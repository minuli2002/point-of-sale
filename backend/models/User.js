const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, unique: true, sparse: true },
  role: {
    type: String,
    enum: ["customer", "admin", "manager", "cashier"],
    default: "customer",
  },
  managerId: { type: String },
  designation: { type: String },
  cashierId: { type: String },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);