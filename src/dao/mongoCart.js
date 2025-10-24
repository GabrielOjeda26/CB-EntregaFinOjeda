import  CartModel  from "../models/cart.model.js";
import  ProductModel  from "../models/product.model.js";

export default class MongoCart {
  async createCart() {
    const cart = new CartModel();
    await cart.save();
    return cart;
  }

  async getCartById(cid) {
    return await CartModel.findById(cid).populate("products.product").lean();
  }

  async addProductToCart(cid, pid) {
    const cart = await CartModel.findById(cid);
    if (!cart) throw new Error("Carrito no encontrado");

    const product = await ProductModel.findById(pid);
    if (!product) throw new Error("Producto no encontrado");

    const existingItem = cart.products.find(p => p.product.equals(pid));
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.products.push({ product: pid, quantity: 1 });
    }

    await cart.save();
    return cart;
  }

  async removeProduct(cid, pid) {
    const cart = await CartModel.findById(cid);
    if (!cart) throw new Error("Carrito no encontrado");

    cart.products = cart.products.filter(p => !p.product.equals(pid));
    await cart.save();
    return cart;
  }
}
