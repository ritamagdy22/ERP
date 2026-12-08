const express = require("express");
const router = express.Router();
const db = require("../db");

// GET /manager  -> all accounts that have the manager role
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT account_id, employee_id, role, is_active FROM system_account WHERE role = 'manager'"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;