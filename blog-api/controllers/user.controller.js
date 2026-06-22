const jwt = require("jsonwebtoken");
const pool = require("../db");

const registerUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "กรุณากรอก username และ password",
      });
    }

    const [existingRows] = await pool.query(
      `SELECT id FROM users WHERE username = ?`,
      [username]
    );

    if (existingRows.length > 0) {
      return res.status(409).json({
        message: "Username นี้ถูกใช้งานแล้ว",
      });
    }

    await pool.query(
      `INSERT INTO users (username, password, role) VALUES (?, ?, 'user')`,
      [username, password]
    );

    res.status(201).json({ message: "Register สำเร็จ" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    const [rows] = await pool.query(
      `SELECT * FROM users WHERE username = ? AND role = 'user'`,
      [username]
    );

    if (rows.length === 0 || password !== rows[0].password) {
      return res.status(401).json({
        message: "Username หรือ Password ไม่ถูกต้อง",
      });
    }

    const user = rows[0];
    const token = jwt.sign(
      { id: user.id, username: user.username, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login สำเร็จ",
      token,
      username: user.username,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
};
