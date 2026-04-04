const User = require("../models/User");
const bcrypt = require("bcryptjs");

const seedAdmin = async () => {
  try {
    const existing = await User.findOne({ email: "admin1@gmail.com" });
    if (!existing) {
      const hashed = await bcrypt.hash("admin12345", 10);
      await User.create({
        name: "Default Admin",
        email: "admin1@gmail.com",
        password: hashed,
        role: "admin",
      });
      console.log("Default admin seeded.");
    }
  } catch (err) {
    console.error("Seed error:", err.message);
  }
};

module.exports = seedAdmin;