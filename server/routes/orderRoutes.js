const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Order = require("../models/Order");
const Service = require("../models/Service");
const { normalizePhone, isValidPhone } = require("../utils/phone");

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

router.post("/", async (req, res) => {
  try {
    const { customerName, phone, address, serviceId, quantity, pickupDate, notes } = req.body || {};
    const qty = Number(quantity);
    if (!String(customerName || "").trim() || !isValidPhone(phone) || !String(address || "").trim() || !mongoose.isValidObjectId(serviceId) || !Number.isInteger(qty) || qty < 1 || !validDate(pickupDate)) {
      return res.status(400).json({ message: "Provide a name, valid Pakistani mobile number, address, service, whole-number quantity and valid YYYY-MM-DD pickup date." });
    }
    const service = await Service.findOne({ _id: serviceId, active: true });
    if (!service) return res.status(404).json({ message: "Selected service is unavailable." });
    const order = await Order.create({
      customerName: String(customerName).trim(), phone: normalizePhone(phone), address: String(address).trim(),
      service: service._id, serviceName: service.name, quantity: qty, price: service.price,
      totalPrice: service.price * qty, pickupDate, notes: String(notes || "").trim(),
    });
    return res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    console.error("Create order error:", error);
    return res.status(500).json({ message: "Unable to place order. Please try again." });
  }
});

router.get("/", async (req, res) => {
  try {
    const phone = normalizePhone(req.query.phone);
    if (!isValidPhone(phone)) return res.status(400).json({ message: "A valid customer mobile number is required." });
    const orders = await Order.find({ phone }).populate("service", "name price").sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    console.error("Fetch orders error:", error);
    return res.status(500).json({ message: "Unable to fetch orders." });
  }
});

// Status updates require an admin key configured in server/.env.
router.patch("/:id/status", async (req, res) => {
  try {
    const configuredKey = process.env.ADMIN_API_KEY;
    if (!configuredKey || req.get("x-admin-key") !== configuredKey) {
      return res.status(401).json({ message: "Admin authorization required." });
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid order ID." });
    const allowed = ["Pending", "Picked Up", "Processing", "Completed", "Delivered", "Cancelled"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid order status." });
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ message: "Order not found." });
    return res.json({ message: "Order status updated", order });
  } catch (error) {
    console.error("Update order status error:", error);
    return res.status(500).json({ message: "Unable to update order status." });
  }
});
module.exports = router;
