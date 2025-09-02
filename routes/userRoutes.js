const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { User, userSchema } = require("../models/User");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const User = await User.find({});
    if (!User) {
      return res.status(404).json({ message: "data user not found" });
    }
    res.status(200).json({ data: User });
  } catch (err) {
    res.status(500).json({ message: "Error fetching data User", error: err });
  }
});

router.post("/register", async (req, res) => {
  try {
    const { frontname, backname, username, role, password } = req.body;

    // Validasi dasar
    if (!frontname || !backname || !username || !role || !password) {
      return res.status(400).json({ message: "Data tidak lengkap" });
    }

    // Cek apakah username sudah digunakan
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({ message: "Username sudah terdaftar" });
    }

    // Enkripsi password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Buat user baru dengan password yang sudah dienkripsi
    const newUser = new User({
      frontname,
      backname,
      username,
      role,
      password: hashedPassword,
    });

    const savedUser = await newUser.save();

    // Jangan tampilkan password di response
    const { password: _, ...userWithoutPassword } = savedUser.toObject();

    res.status(201).json({
      message: "User berhasil dibuat",
      data: userWithoutPassword,
    });
  } catch (err) {
    res.status(500).json({
      message: "Gagal membuat user",
      error: err.message,
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validasi input
    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username dan password wajib diisi" });
    }

    // Cek apakah user ada
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    // Cek password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    // Buat JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    // Sembunyikan password dari response
    const { password: _, ...userWithoutPassword } = user.toObject();

    res.status(200).json({
      message: "Login berhasil",
      token,
      data: userWithoutPassword,
    });
  } catch (err) {
    res.status(500).json({
      message: "Gagal login",
      error: err.message,
    });
  }
});

module.exports = router;
