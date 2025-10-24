import express from "express";
import { engine } from "express-handlebars";
import { Server } from "socket.io";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import productsRouter from "./src/routes/products.router.js";
import cartsRouter from "./src/routes/carts.router.js";
import viewsRouter from "./src/routes/views.router.js";
import MongoProduct from "./src/dao/mongoProduct.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const productManager = new MongoProduct();

// Conexión MongoDB
const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017/mi_tienda";

mongoose.connect(MONGO_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("Conectado a MongoDB"))
.catch(err => console.error("Error MongoDB:", err));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Handlebars 
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname,"views"));

// Rutas
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);

// WebSockets
io.on("connection", async (socket) => {
  console.log("Cliente conectado", socket.id);

  // Enviar lista inicial
  socket.emit("updateProducts", await productManager.getProducts());

  // Escuchar nuevo producto
  socket.on("newProduct", async (data) => {
    console.log("newProduct recibido en servidor:", data);
    await productManager.addProduct(data);
    io.emit("updateProducts", await productManager.getProducts());
  });

  // Escuchar eliminación
  socket.on("deleteProduct", async (id) => {
    console.log("deleteProduct recibido en servidor", id);
    await productManager.deleteProduct(id);
    io.emit("updateProducts", await productManager.getProducts());
  });
});

// Server
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => console.log(`🚀 Servidor en http://localhost:${PORT}`));
