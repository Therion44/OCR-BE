const express = require("express");
const multer = require("multer");
const Tesseract = require("tesseract.js");
const path = require("path");
const File = require("../models/File");
const fs = require("fs");
const sharp = require("sharp");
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
const scanMemory = multer();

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
router.post("/ocr", scanMemory.single("image"), async (req, res) => {
  try {
    const imageBuffer = req.file.buffer;

    // Preprocessing yang disarankan: resize + grayscale + normalize + sharpen
    const processedBuffer = await sharp(imageBuffer)
      .resize({ width: 1000 }) // Perbesar untuk meningkatkan visibilitas karakter kecil
      .grayscale() // Ubah ke grayscale
      .normalize() // Sesuaikan kontras dan brightness otomatis
      .sharpen() // Perjelas kontur teks
      .toBuffer();

    // OCR dengan konfigurasi yang lebih akurat
    const {
      data: { text },
    } = await Tesseract.recognize(processedBuffer, "eng", {
      logger: (m) => console.log(m),
      config: {
        tessedit_pageseg_mode: "6", // Block teks tunggal
        tessedit_char_whitelist:
          "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-/:., ",
        preserve_interword_spaces: "1",
      },
    });

    // Ekstraksi pola dari hasil OCR
    const shipperName = text.match(/(?:SHIPPER|EXPORTER)\s*(.+)/i);
    const buyerName = text.match(/(?:BUYER|CONSIGNEE):\s*(.+)/i);
    const invoiceName = text.match(/\bNR|INVOICE\b\s*([A-Za-z0-9\-]+)/i);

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
