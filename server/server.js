const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Service = require("./models/Service");

const serviceRoutes = require("./routes/serviceRoutes");
const orderRoutes = require("./routes/orderRoutes");
const complaintRoutes = require("./routes/complaintRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Fahim Laundry API is running",
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});

app.use("/api/services", serviceRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/complaints", complaintRoutes);

// Add demo services if the database is empty
async function seedServices() {
  const count = await Service.countDocuments();

  if (count === 0) {
    await Service.insertMany([
      {
  name: "Dry Cleaning",
  description: "Professional cleaning for delicate garments.",
  icon: "dry-cleaning",
  price: 250,
  unit: "per item"
},
      {
        name: "Regular Laundry",
        description: "Washing for everyday clothes.",
        icon: "regular-laundry",
        price: 150,
        unit: "per item",
      },
      {
        name: "Curtain Cleaning",
        description: "Careful cleaning for household curtains.",
        icon: "curtains",
        price: 500,
        unit: "per item",
      },
      {
        name: "Ironing",
        description: "Professional ironing service.",
        icon: "ironing",
        price: 100,
        unit: "per item",
      },
      {
        name: "Special Garments",
        description: "Extra care for delicate clothing.",
        icon: "special-garments",
        price: 300,
        unit: "per item",
      },
    ]);

    console.log("Demo services added to database");
  }
}

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    await seedServices();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Fahim Laundry API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
