const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Get users by role
const getUsersByRole = async (req, res) => {
  const { role } = req.params;
  try {
    const users = await User.find({ role }).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create user (by admin)
const createUser = async (req, res) => {
  const { name, email, password, phone, role, managerId, designation, cashierId } = req.body;
  try {
    if (!name || !email || !password || !role)
      return res.status(400).json({ message: "Required fields missing" });

    if (!email.includes("@"))
      return res.status(400).json({ message: "Invalid email address" });

    const emailExists = await User.findOne({ email });
    if (emailExists) return res.status(400).json({ message: "Email already exists" });

    if (phone) {
      if (!/^\d{10}$/.test(phone))
        return res.status(400).json({ message: "Phone must be a 10-digit number" });
      const phoneExists = await User.findOne({ phone });
      if (phoneExists) return res.status(400).json({ message: "Phone number already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email, password: hashed, phone, role,
      managerId, designation, cashierId
    });
    const { password: _, ...userData } = user.toObject();
    res.status(201).json(userData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update user (by admin)
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, password, designation, cashierId, managerId } = req.body;
  try {
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (email && email !== user.email) {
      if (!email.includes("@")) return res.status(400).json({ message: "Invalid email" });
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ message: "Email already in use" });
      user.email = email;
    }
    if (phone && phone !== user.phone) {
      if (!/^\d{10}$/.test(phone)) return res.status(400).json({ message: "Phone must be 10 digits" });
      const exists = await User.findOne({ phone });
      if (exists) return res.status(400).json({ message: "Phone already in use" });
      user.phone = phone;
    }
    if (name) user.name = name;
    if (designation) user.designation = designation;
    if (cashierId) user.cashierId = cashierId;
    if (managerId) user.managerId = managerId;
    if (password) user.password = await bcrypt.hash(password, 10);

    await user.save();
    const { password: _, ...userData } = user.toObject();
    res.json(userData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getUsersByRole, createUser, updateUser, deleteUser };