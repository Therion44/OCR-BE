const express = require("express");
require("dotenv").config();
const mongoose = require("mongoose");
const fileRoutes = require("./routes/fileRoutes");
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const db = require("./config/db");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

db;
app.use(cors());
// Maksimal ukuran payload JSON (misalnya 50MB)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/api/files/", fileRoutes);
app.use("/api/products/", productRoutes);
app.use("/api/", userRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
