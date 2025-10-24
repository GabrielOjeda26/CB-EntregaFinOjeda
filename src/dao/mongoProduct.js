import  ProductModel  from "../models/product.model.js";

export default class MongoProduct {
  async getProducts() {
    return await ProductModel.find().lean();
  }

  async getProductById(id) {
    return await ProductModel.findById(id).lean();
  }

  async addProduct(productData) {
    const product = new ProductModel(productData);
    await product.save();
    return product;
  }

  async deleteProduct(id) {
    return await ProductModel.findByIdAndDelete(id);
  }

  async updateProduct(id, data) {
    return await ProductModel.findByIdAndUpdate(id, data, { new: true });
  }
}
