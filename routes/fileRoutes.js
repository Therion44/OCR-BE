const express = require("express");
const multer = require("multer");
const path = require("path");
const File = require("../models/File");
const router = express.Router();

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
