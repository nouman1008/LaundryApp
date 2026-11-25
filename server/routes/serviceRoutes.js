const express = require("express");
const router = express.Router();
const Service = require("../models/Service");
router.get("/", async (req, res) => {
  try { return res.json(await Service.find({ active: true }).sort({ name: 1 })); }
  catch (error) { console.error(error); return res.status(500).json({ message: "Unable to fetch services." }); }
});
router.post("/", async (req, res) => {
  try {
    if (!process.env.ADMIN_API_KEY || req.get("x-admin-key") !== process.env.ADMIN_API_KEY) return res.status(401).json({ message: "Admin authorization required." });
    const { name, description, icon, price, unit } = req.body || {};
    const numericPrice = Number(price);
    if (!String(name || "").trim() || price === undefined || !Number.isFinite(numericPrice) || numericPrice < 0) return res.status(400).json({ message: "Valid service name and non-negative price are required." });
    const service = await Service.create({ name: String(name).trim(), description: String(description || "").trim(), icon: String(icon || ""), price: numericPrice, unit: String(unit || "per item") });
    return res.status(201).json(service);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A service with this name already exists." });
    console.error(error); return res.status(400).json({ message: "Unable to create service." });
  }
});
module.exports = router;
