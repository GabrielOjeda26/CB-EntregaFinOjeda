import { Router } from "express";
import ProductModel from "../models/product.model.js";
import CartModel from "../models/cart.model.js";

const router = Router();

router.get("/", (req, res) => {
  res.render("login");
});
//  GET /
router.get("/index", async (req, res) => {
  try {
    const products = await ProductModel.find().lean();
    console.log("Productos cargados desde MongoDB:", products);
    res.render("products/index", { products });
  } catch (error) {
    console.error("Error al cargar la página principal:", error);
    res.status(500).send("Error al cargar la página principal");
  }
});


//  GET /products
router.get("/products", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const page = parseInt(req.query.page) || 1;
    const sort = req.query.sort === "asc" ? 1 : req.query.sort === "desc" ? -1 : null;
    const query = req.query.query ? { category: req.query.query } : {};

    const options = { limit, page };
    if (sort) options.sort = { price: sort };

    const result = await ProductModel.paginate
      ? await ProductModel.paginate(query, options)
      : {
          docs: await ProductModel.find(query).limit(limit).skip((page - 1) * limit).lean(),
          totalPages: 1,
          page,
          hasPrevPage: false,
          hasNextPage: false,
          prevPage: null,
          nextPage: null,
        };

    const { totalPages, hasPrevPage, hasNextPage, prevPage, nextPage } = result;

    const baseUrl = "/products";
    const prevLink = hasPrevPage ? `${baseUrl}?page=${prevPage}` : null;
    const nextLink = hasNextPage ? `${baseUrl}?page=${nextPage}` : null;

    res.render("products/index", {
      products: result.docs,
      page: result.page,
      totalPages,
      hasNextPage,
      hasPrevPage,
      nextLink,
      prevLink,
    });
  } catch (error) {
    console.error("Error al obtener productos:", error);
    res.status(500).send("Error al cargar los productos");
  }
});

// GET /products/:pid
router.get("/products/:pid", async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.pid).lean();
    if (!product) return res.status(404).send("Producto no encontrado");
    res.render("products/detail", { product });
  } catch (error) {
    console.error("Error al obtener producto:", error);
    res.status(500).send("Error al cargar el producto");
  }
});

// GET /carts/:cid
router.get("/carts/:cid", async (req, res) => {
  try {
    const cart = await CartModel.findById(req.params.cid)
      .populate("products.product")
      .lean();

    if (!cart) return res.status(404).send("Carrito no encontrado");

    res.render("carts/detail", { cart });
  } catch (error) {
    console.error("Error al obtener carrito:", error);
    res.status(500).send("Error al cargar el carrito");
  }
});
router.get("/home", async (req, res) => {
  const products = await ProductModel.find().lean();
  res.render("home", { products });
});


export default router;
