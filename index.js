require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
app.use(express.json());

// Connect to the database
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// 1) GET ALL customers
app.get("/customer", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM customer");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2) GET ONE customer
app.get("/customer/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM customer WHERE id = ?", [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3) ADD a customer
app.post("/customer", async (req, res) => {
  try {
    const name = req.body.name;
    const email = req.body.email;
    await db.query("INSERT INTO customer (name, email) VALUES (?, ?)", [name, email]);
    res.json({ message: "Customer added" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4) UPDATE a customer
app.put("/customer/:id", async (req, res) => {
  try {
    const name = req.body.name;
    const email = req.body.email;
    await db.query("UPDATE customer SET name = ?, email = ? WHERE id = ?", [name, email, req.params.id]);
    res.json({ message: "Customer updated" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5) DELETE a customer
app.delete("/customer/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM customer WHERE id = ?", [req.params.id]);
    res.json({ message: "Customer deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start the server
app.listen(9000, () => console.log("Server running on http://localhost:9000"));