const express = require("express");
const { Products, productsSchema } = require("../models/Products");
const File = require("../models/File");
const verifyToken = require("../Middlewares/verifyToken");
const verifyRole = require("../Middlewares/verifyRole");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { log } = require("console");
const router = express.Router();

// Konfigurasi penyimpanan file PDF
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Hanya file PDF yang diizinkan"));
    }
    cb(null, true);
  },
});

router.get("/", async (req, res) => {
  try {
    const dataProducts = await Products.find({});
    if (!dataProducts) {
      return res.status(404).json({ message: "data products not found" });
    }
    res.status(200).json({ data: dataProducts });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching data products", error: err });
  }
});

router.get("/jenis-product", (req, res) => {
  const enumValues = productsSchema.path("jenis_product").enumValues;
  res.json(enumValues);
});

router.get("/:invoice_number", async (req, res) => {
  const { invoice_number } = req.params;

  try {
    const product = await Products.findOne({ invoice_number });

    if (!product) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// Route POST
router.post("/", upload.single("dokumen"), async (req, res) => {
  const filePath = path.posix.join("uploads", req.file.filename); // simpan RELATIF path

  const defaultAuth = [
    {
      jenis_autentikasi: "Administratif",
      status: "Belum Dilakukan",
      tanggal_autentikasi: new Date(),
      penanggung_jawab: "Petugas Administrasi",
      keterangan: "",
    },
    {
      jenis_autentikasi: "Kontainer",
      status: "Belum Dilakukan",
      tanggal_autentikasi: new Date(),
      penanggung_jawab: "Petugas Lapangan",
      keterangan: "",
    },
    {
      jenis_autentikasi: "Fisik Produk",
      status: "Belum Dilakukan",
      tanggal_autentikasi: new Date(),
      penanggung_jawab: "Petugas Lapangan",
      keterangan: "",
    },
    {
      jenis_autentikasi: "Fisik Laboratorium",
      status: "Belum Dilakukan",
      tanggal_autentikasi: new Date(),
      penanggung_jawab: "Petugas Laboratorium",
      keterangan: "",
    },
  ];

  // Simpan metadata file
  const newFile = new File({
    name: req.file.originalname,
    path: filePath,
    size: req.file.size,
  });

  await newFile.save();

  try {
    const {
      invoice_number,
      jenis_product,
      tanggal_masuk,
      status_autentikasi,
      keterangan,
      autentikasi,
    } = req.body;

    // Validasi dasar
    if (
      !invoice_number ||
      !jenis_product ||
      !status_autentikasi ||
      !keterangan ||
      !Array.isArray(JSON.parse(autentikasi || "[]"))
    ) {
      return res
        .status(400)
        .json({ message: "Data tidak lengkap atau autentikasi bukan array" });
    }

    // Simpan file PDF (sudah dilakukan oleh multer, tapi bisa simpan nama file di DB)
    // const pdfPath = req.file ? req.file.filename : null;

    const newProduct = new Products({
      invoice_number,
      jenis_product,
      tanggal_masuk: tanggal_masuk || Date.now(),
      status_autentikasi,
      keterangan,
      autentikasi: defaultAuth,
      dokumen: newFile._id,
      // pdf_filename: pdfPath, // misal kamu tambahkan field ini di schema
    });

    const savedProduct = await newProduct.save();

    res
      .status(201)
      .json({ message: "Produk berhasil ditambahkan", data: savedProduct });
  } catch (err) {
    res.status(500).json({
      message: "Gagal menyimpan produk",
      error: err.message,
    });
  }
});

router.get("/:id/file", async (req, res) => {
  try {
    const product = await Products.findById(req.params.id).populate("dokumen");
    console.log(product);

    if (!product || !product.dokumen) {
      return res.status(404).json({ message: "File tidak ditemukan" });
    }

    // Misal path file tersimpan di: product.file.path
    const filePath = path.resolve(__dirname, "..", product.dokumen.path);
    res.sendFile(filePath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal ambil file", error: err });
  }
});

module.exports = router;
