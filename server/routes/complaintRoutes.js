const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Complaint = require("../models/Complaint");
const Order = require("../models/Order");
const { normalizePhone, isValidPhone } = require("../utils/phone");

router.post("/", async (req, res) => {
  try {
    const { customerName, phone, orderId, message } = req.body || {};
    const cleanName = String(customerName || "").trim();
    const cleanMessage = String(message || "").trim();
    const cleanPhone = normalizePhone(phone);
    if (!cleanName || !cleanMessage || !isValidPhone(cleanPhone)) {
      return res.status(400).json({ message: "A name, valid Pakistani mobile number and complaint message are required." });
    }
    if (cleanMessage.length > 2000) return res.status(400).json({ message: "Complaint must be 2,000 characters or fewer." });
    let linkedOrder = null;
    const entered = String(orderId || "").trim().toUpperCase();
    if (entered) {
      if (/^[A-F0-9]{24}$/.test(entered) && mongoose.isValidObjectId(entered)) {
        linkedOrder = await Order.findOne({ _id: entered, phone: cleanPhone });
      } else if (/^[A-F0-9]{8}$/.test(entered)) {
        const matches = await Order.find({ phone: cleanPhone });
        linkedOrder = matches.find(o => o._id.toString().slice(-8).toUpperCase() === entered) || null;
      }
      if (!linkedOrder) return res.status(404).json({ message: "Order not found for this phone number. Check the Order ID." });
    }
    const complaint = await Complaint.create({ customerName: cleanName, phone: cleanPhone, orderId: linkedOrder?._id || null, message: cleanMessage });
    return res.status(201).json({ message: "Complaint submitted successfully", complaint });
  } catch (error) {
    console.error("Complaint submission error:", error);
    return res.status(500).json({ message: "Unable to submit complaint. Please try again." });
  }
});

router.get("/", async (req, res) => {
  try {
    const phone = normalizePhone(req.query.phone);
    if (!isValidPhone(phone)) return res.status(400).json({ message: "A valid customer mobile number is required." });
    const complaints = await Complaint.find({ phone }).populate("orderId", "serviceName status").sort({ createdAt: -1 });
    return res.json(complaints);
  } catch (error) {
    console.error("Fetch complaints error:", error);
    return res.status(500).json({ message: "Unable to fetch complaints." });
  }
});
module.exports = router;
