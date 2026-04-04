const Settings = require("../models/Settings");

const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateStoreInfo = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();
    const { storeName, location, contactNumber } = req.body;
    if (storeName) settings.storeName = storeName;
    if (location !== undefined) settings.location = location;
    if (contactNumber !== undefined) settings.contactNumber = contactNumber;
    await settings.save();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const addDiscount = async (req, res) => {
  try {
    const { percentage, startDate, endDate } = req.body;
    if (!percentage || !startDate || !endDate)
      return res.status(400).json({ message: "All fields required" });
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();
    settings.discounts.push({ percentage, startDate, endDate });
    await settings.save();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const settings = await Settings.findOne();
    settings.discounts = settings.discounts.filter(d => d._id.toString() !== id);
    await settings.save();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const addTax = async (req, res) => {
  try {
    const { percentage, startDate, endDate } = req.body;
    if (!percentage || !startDate || !endDate)
      return res.status(400).json({ message: "All fields required" });
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();
    settings.taxes.push({ percentage, startDate, endDate });
    await settings.save();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteTax = async (req, res) => {
  try {
    const { id } = req.params;
    const settings = await Settings.findOne();
    settings.taxes = settings.taxes.filter(t => t._id.toString() !== id);
    await settings.save();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getSettings, updateStoreInfo, addDiscount, deleteDiscount, addTax, deleteTax };