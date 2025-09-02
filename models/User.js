const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  frontname: { type: String, required: true },
  backname: { type: String, required: true },
  username: { type: String, required: true },
  role: {
    type: String,
    required: true,
    enum: [
      "Petugas Administrasi",
      "Petugas Lapangan",
      "Petugas Laboratorium",
      "Kepala Departemen",
    ],
  },
  password: { type: String, required: true },
});

// Buat model untuk user
const User = mongoose.model("User", userSchema);

module.exports = { User, userSchema };
