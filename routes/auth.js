const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const db = require("../db");

const saltRounds = 10;

router.post("/register", async (req, res) => {
  try {
    const employee_id = req.body.employee_id;
    const password = req.body.password;

    const hash = await bcrypt.hash(password, saltRounds);

    await db.query(
      "INSERT INTO system_account (employee_id, password_hash) VALUES (?, ?)",
      [employee_id, hash]
    );

    res.json({ message: "Account created" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const employee_id = req.body.employee_id;
    const password = req.body.password;

    const [rows] = await db.query(
      "SELECT * FROM system_account WHERE employee_id = ?",
      [employee_id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Wrong employee id or password" });
    }

    const isMatch = await bcrypt.compare(password, rows[0].password_hash);

    if (!isMatch) {
      return res.status(401).json({ message: "Wrong employee id or password" });
    }

    res.json({ message: "Login successful", role: rows[0].role });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;