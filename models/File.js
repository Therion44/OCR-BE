const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  path: { type: String, required: true },
  size: { type: String, required: true },
  uploadDate: { type: Date, default: Date.now },
});

// Buat model untuk file
const File = mongoose.model("File", fileSchema);

module.exports = File;
