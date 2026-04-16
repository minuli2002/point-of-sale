const Product = require("../models/Product");

const listProducts = async (req, res) => {
  try {
    const { q, includeInactive } = req.query;
    const canViewInactive =
      includeInactive === "true" && ["admin", "manager"].includes(req.user?.role);
    const filter = canViewInactive ? {} : { isActive: true };

    if (q && q.trim()) {
      const query = q.trim();
      filter.$or = [
        { name: { $regex: query, $options: "i" } },
        { sku: { $regex: query, $options: "i" } },
        { barcode: { $regex: query, $options: "i" } },
      ];
    }

    const products = await Product.find(filter)
      .sort({ name: 1 })
      .limit(100)
      .select("name sku barcode price stockQty isActive");

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, sku, barcode, price, stockQty = 0 } = req.body;

    if (!name || !sku || price === undefined || price === null) {
      return res.status(400).json({ message: "Name, SKU, and price are required" });
    }

    const existingSku = await Product.findOne({ sku: sku.trim() });
    if (existingSku) return res.status(400).json({ message: "SKU already exists" });

    if (barcode) {
      const existingBarcode = await Product.findOne({ barcode: barcode.trim() });
      if (existingBarcode) return res.status(400).json({ message: "Barcode already exists" });
    }

    const product = await Product.create({
      name: name.trim(),
      sku: sku.trim(),
      barcode: barcode ? barcode.trim() : undefined,
      price: Number(price),
      stockQty: Number(stockQty),
      isActive: true,
    });

    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sku, barcode, price, stockQty, isActive } = req.body;

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (sku && sku.trim() !== product.sku) {
      const existingSku = await Product.findOne({ sku: sku.trim() });
      if (existingSku) return res.status(400).json({ message: "SKU already exists" });
      product.sku = sku.trim();
    }

    if (barcode !== undefined) {
      const normalizedBarcode = barcode ? barcode.trim() : "";
      if (normalizedBarcode && normalizedBarcode !== product.barcode) {
        const existingBarcode = await Product.findOne({ barcode: normalizedBarcode });
        if (existingBarcode) return res.status(400).json({ message: "Barcode already exists" });
      }
      product.barcode = normalizedBarcode || undefined;
    }

    if (name !== undefined) product.name = name.trim();
    if (price !== undefined) product.price = Number(price);
    if (stockQty !== undefined) product.stockQty = Number(stockQty);
    if (isActive !== undefined) product.isActive = Boolean(isActive);

    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    product.isActive = false;
    await product.save();

    res.json({ message: "Product deactivated" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { listProducts, createProduct, updateProduct, deleteProduct };
