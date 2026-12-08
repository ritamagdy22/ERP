const express = require("express");
const router = express.Router();
const db = require("../db");

// GET /employee
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM employee");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /employee/1
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM employee WHERE employee_id = ?", [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;