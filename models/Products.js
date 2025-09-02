const mongoose = require("mongoose");

const AutentikasiSchema = new mongoose.Schema({
  jenis_autentikasi: {
    type: String,
    required: true,
    enum: ["Administratif", "Kontainer", "Fisik Produk", "Fisik Laboratorium"], // contoh jenis autentikasi
  },
  status: {
    type: String,
    required: true,
    enum: ["Lolos", "Tidak Lolos", "Belum Dilakukan"],
  },
  tanggal_autentikasi: { type: Date, required: true },
  penanggung_jawab: { type: String, required: true },
  keterangan: { type: String },
  // dokumen_pdf: { type: String }, // url/path dokumen pdf autentikasi tahap ini
});

const productsSchema = new mongoose.Schema({
  invoice_number: { type: String, required: true },
  jenis_product: {
    type: String,
    required: true,
    enum: [
      "Daging Sapi",
      "Daging Babi",
      "Daging Ayam",
      "Ikan",
      "Daging Kerbau",
    ],
  },
  tanggal_masuk: { type: Date, default: Date.now },
  status_autentikasi: { type: String, required: true },
  keterangan: { type: String, required: true },

  // Tambahkan array autentikasi yang berisi detail tiap tahap
  autentikasi: [AutentikasiSchema],
  dokumen: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "File",
  },
});

const Products = mongoose.model("products", productsSchema);

module.exports = {
  Products,
  productsSchema,
};
