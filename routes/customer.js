const express = require("express");
const router = express.Router();
const db = require("../db");

// GET /customer
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM customer");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /customer/5
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM customer WHERE id = ?", [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /customer
router.post("/", async (req, res) => {
  try {
    const name = req.body.name;
    const email = req.body.email;
    await db.query("INSERT INTO customer (name, email) VALUES (?, ?)", [name, email]);
    res.json({ message: "Customer added" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /customer/5
router.put("/:id", async (req, res) => {
  try {
    const name = req.body.name;
    const email = req.body.email;
    await db.query("UPDATE customer SET name = ?, email = ? WHERE id = ?", [name, email, req.params.id]);
    res.json({ message: "Customer updated" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /customer/5
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM customer WHERE id = ?", [req.params.id]);
    res.json({ message: "Customer deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;