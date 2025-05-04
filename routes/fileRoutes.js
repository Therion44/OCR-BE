const express = require("express");
const multer = require("multer");
const Tesseract = require("tesseract.js");
const path = require("path");
const File = require("../models/File");
const fs = require("fs");
const router = express.Router();

// Fungsi untuk mengonversi base64 menjadi file
const base64ToImage = (base64Data, filePath) => {
  const buffer = Buffer.from(base64Data, "base64");
  fs.writeFileSync(filePath, buffer);
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    console.log(req.file);
    const newFile = new File({
      name: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
    });
    await newFile.save();
    res
      .status(201)
      .json({ message: "File uploaded successfully", file: newFile });
  } catch (error) {
    res.status(500).json({ message: error });
  }
});

router.post("/ocr", async (req, res) => {
  const { imageBase64 } = req.body; // Mendapatkan data base64 dari request body
  // console.log(imageBase64);

  if (!imageBase64) {
    return res.status(400).json({ error: "No image data provided" });
  }

  // Folder temp di luar folder routes
  const tempDir = path.join(__dirname, "..", "temp");
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

  const tempImagePath = path.join(tempDir, "temp_image.png");

  try {
    // Konversi base64 menjadi file gambar sementara
    base64ToImage(imageBase64, tempImagePath);

    // Proses gambar dengan Tesseract
    const {
      data: { text },
    } = await Tesseract.recognize(tempImagePath, "eng");

    // Hapus gambar sementara setelah selesai
    fs.unlinkSync(tempImagePath);

    // Ekstraksi info tertentu dari text hasil OCR
    const shipperName = text.match(/Shipper:\s*([^P]+)/i);
    const buyerName = text.match(/BUYER:\s*(.*?)\s*Address:/i);
    const invoiceName = text.match(
      /COMMERCIAL INVOICE\s+NR\s+([A-Za-z0-9\-]+)/i
    );

    res.json({
      text,
      shipperName: shipperName ? shipperName[1].trim() : null,
      buyerName: buyerName ? buyerName[1].trim() : null,
      invoiceName: invoiceName ? invoiceName[1].trim() : null,
    });
  } catch (error) {
    console.error("Error during OCR process:", error);
    res
      .status(500)
      .json({ error: "OCR processing failed", message: error.message });
  }
});

// Route untuk mendapatkan file PDF berdasarkan ID
router.get("/file/:id", async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }
    res.sendFile(path.resolve(file.path));
  } catch (err) {
    res.status(500).json({ message: "Error fetching file", error: err });
  }
});

// Route untuk mendapatkan file PDF semua file
router.get("/", async (req, res) => {
  try {
    const file = await File.find({});
    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }
    res.status(200).json({ file: file });
  } catch (err) {
    res.status(500).json({ message: "Error fetching file", error: err });
  }
});

module.exports = router;
