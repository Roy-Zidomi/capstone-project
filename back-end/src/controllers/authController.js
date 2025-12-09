import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

// =========================
// REGISTER
// =========================
export const register = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const check = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    if (check.rows.length > 0) return res.status(400).json({ error: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);

    // Menyimpan ke kolom password_hash
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email`,
      [name, email, hashedPassword]
    );

    res.status(201).json({ message: "Register success", user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// =========================
// LOGIN 
// =========================
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Mengambil data user
    const result = await pool.query("SELECT * FROM users WHERE email=$1", [email]);

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Email tidak ditemukan" });
    }

    const user = result.rows[0];

    // Mengambil password dari database (kolom password_hash)
    const dbPassword = user.password_hash;

    console.log("Cek Login:", email); // Debugging di terminal

    let isValid = false;

    // Pengecekan 1 : Apakah password sama persis "123456"? (Teks Biasa)
    if (password === dbPassword) {
      isValid = true;
    }
    // Pengecekan 2 : Jika tidak sama, cek pakai Bcrypt (untuk user lain)
    else {
      // Membungkus try-catch agar kalau formatnya bukan hash, dia TIDAK CRASH (Error 500)
      try {
        isValid = await bcrypt.compare(password, dbPassword);
      } catch (e) {
        isValid = false; // Anggap salah password, jangan bikin server mati
      }
    }

    if (!isValid) {
      return res.status(400).json({ error: "Password Salah" });
    }

    // Login Sukses
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || "RAHASIA",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login success",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (err) {
    // Ini akan mencetak error jelas di terminal jika masih gagal
    console.error("LOGIN CRASH:", err);
    res.status(500).json({ error: "Server error saat login" });
  }
};