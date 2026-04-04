const mongoose = require("mongoose");

const discountSchema = new mongoose.Schema({
  percentage: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
}, { timestamps: true });

const taxSchema = new mongoose.Schema({
  percentage: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
}, { timestamps: true });

const settingsSchema = new mongoose.Schema({
  storeName: { type: String, default: "Green Cart" },
  location: { type: String, default: "" },
  contactNumber: { type: String, default: "" },
  discounts: [discountSchema],
  taxes: [taxSchema],
}, { timestamps: true });

module.exports = mongoose.model("Settings", settingsSchema);