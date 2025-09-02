const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  // Format harus: Bearer token
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Token tidak ditemukan, akses ditolak" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Menyimpan info user dari token (misal: id, role)
    next();
  } catch (err) {
    res
      .status(403)
      .json({ message: "Token tidak valid atau sudah kedaluwarsa" });
  }
};

module.exports = verifyToken;
