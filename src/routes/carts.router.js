import { Router } from "express";
import CartModel from "../models/cart.model.js";
import ProductModel from "../models/product.model.js";
import mongoose from "mongoose";

const router = Router();

// POST /api/carts 
router.post("/", async (req, res) => {
  try {
    const cart = await CartModel.create({ products: [] });
    res.status(201).json(cart);
  } catch (error) { res.status(500).json({ error: "Error al crear el carrito" }); }
});

// POST /api/carts/:cid/product/:pid 
router.post("/:cid/product/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

    const productIndex = cart.products.findIndex(
      (p) => p.product.toString() === pid
    );

    if (productIndex >= 0) {
      cart.products[productIndex].quantity++;
    } else {
      cart.products.push({ product: pid });
    }

    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: "Error al agregar producto al carrito" });
  }
});


// DELETE api/carts/:cid/products/:pid 
router.delete("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

    cart.products = cart.products.filter(p => p.product.toString() !== pid);
    await cart.save();
    res.json(cart);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT api/carts/:cid 
router.put("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const { products } = req.body;
    const cart = await CartModel.findByIdAndUpdate(cid, { products }, { new: true });
    res.json(cart);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT api/carts/:cid/products/:pid 
router.put("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity } = req.body;
    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

    const item = cart.products.find(p => p.product.toString() === pid);
    if (!item) return res.status(404).json({ error: "Producto no en carrito" });

    item.quantity = quantity;
    await cart.save();
    res.json(cart);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE api/carts/:cid 
router.delete("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await CartModel.findByIdAndUpdate(cid, { products: [] }, { new: true });
    res.json(cart);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/carts/:cid 
router.get("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await CartModel.findById(cid).populate("products.product").lean();
    if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });
    res.json(cart);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/:cid/checkout", async (req, res) => {
  try {
    const { cid } = req.params;

    const cart = await CartModel.findById(cid).populate("products.product");
    if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

    if (cart.products.length === 0) {
      return res.status(400).json({ error: "El carrito está vacío" });
    }

    let total = 0;
    const detalleCompra = [];

    for (const item of cart.products) {
      const product = item.product;
      const quantity = item.quantity;

      if (product.stock < quantity) {
        return res.status(400).json({
          error: `No hay suficiente stock de "${product.title}". Stock disponible: ${product.stock}`,
        });
      }

      product.stock -= quantity;
      await product.save();

      const subtotal = product.price * quantity;
      total += subtotal;

      detalleCompra.push({
        title: product.title,
        price: product.price,
        quantity,
        subtotal,
      });
    }

    cart.products = [];
    await cart.save();

    res.status(200).json({
      message: "Compra finalizada con éxito 🎉",
      detalle: detalleCompra,
      total,
    });

  } catch (err) {
    console.error("Error al finalizar compra:", err);
    res.status(500).json({ error: "Error al finalizar compra" });
  }
});

export default router;
