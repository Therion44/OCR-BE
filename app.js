const express = require("express");
const mongoose = require("mongoose");
const fileRoutes = require("./routes/fileRoutes");
const db = require("./config/db");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

db;
app.use(cors());
app.use(express.json());

app.use("/api/files/", fileRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
