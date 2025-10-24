import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";  

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  category: String,
  stock: Number,
  thumbnail: String
}, { timestamps: true });

productSchema.plugin(mongoosePaginate);

export default mongoose.model("Product", productSchema);
