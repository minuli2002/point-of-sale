const Product = require("../models/Product");

const defaultProducts = [
  { name: "Fresh Milk 1L", sku: "SKU-MILK-001", barcode: "8901234560011", price: 280, stockQty: 120 },
  { name: "Organic Apples 1kg", sku: "SKU-APP-001", barcode: "8901234560012", price: 450, stockQty: 80 },
  { name: "Basmati Rice 5kg", sku: "SKU-RICE-001", barcode: "8901234560013", price: 1200, stockQty: 60 },
  { name: "Olive Oil 500ml", sku: "SKU-OIL-001", barcode: "8901234560014", price: 1800, stockQty: 40 },
  { name: "Brown Bread", sku: "SKU-BRD-001", barcode: "8901234560015", price: 220, stockQty: 100 },
];

const seedProducts = async () => {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(defaultProducts);
      console.log("Default products seeded.");
    }
  } catch (err) {
    console.error("Product seed error:", err.message);
  }
};

module.exports = seedProducts;
