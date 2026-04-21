const Product = require("../models/Product");
const LOW_STOCK_THRESHOLD = 5;

const parseNonNegativeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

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
      .select("name sku barcode price costPrice stockQty isActive createdAt updatedAt");

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, sku, barcode, price, costPrice = 0, stockQty = 0 } = req.body;

    if (!name || !sku || price === undefined || price === null) {
      return res.status(400).json({ message: "Name, SKU, and price are required" });
    }

    const normalizedPrice = parseNonNegativeNumber(price);
    const normalizedCostPrice = parseNonNegativeNumber(costPrice);
    const normalizedStockQty = parseNonNegativeNumber(stockQty);

    if (normalizedPrice === null || normalizedCostPrice === null || normalizedStockQty === null) {
      return res
        .status(400)
        .json({ message: "Price, cost price, and stock quantity must be non-negative numbers" });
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
      price: normalizedPrice,
      costPrice: normalizedCostPrice,
      stockQty: normalizedStockQty,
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
    const { name, sku, barcode, price, costPrice, stockQty, isActive } = req.body;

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
    if (price !== undefined) {
      const normalizedPrice = parseNonNegativeNumber(price);
      if (normalizedPrice === null) {
        return res.status(400).json({ message: "Price must be a non-negative number" });
      }
      product.price = normalizedPrice;
    }
    if (costPrice !== undefined) {
      const normalizedCostPrice = parseNonNegativeNumber(costPrice);
      if (normalizedCostPrice === null) {
        return res.status(400).json({ message: "Cost price must be a non-negative number" });
      }
      product.costPrice = normalizedCostPrice;
    }
    if (stockQty !== undefined) {
      const normalizedStockQty = parseNonNegativeNumber(stockQty);
      if (normalizedStockQty === null) {
        return res.status(400).json({ message: "Stock quantity must be a non-negative number" });
      }
      product.stockQty = normalizedStockQty;
    }
    if (isActive !== undefined) product.isActive = Boolean(isActive);

    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const adjustProductStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { adjustment, stockQty } = req.body;

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    let nextStockQty = null;

    if (stockQty !== undefined) {
      nextStockQty = parseNonNegativeNumber(stockQty);
      if (nextStockQty === null) {
        return res.status(400).json({ message: "Stock quantity must be a non-negative number" });
      }
    } else if (adjustment !== undefined) {
      const numericAdjustment = Number(adjustment);
      if (!Number.isFinite(numericAdjustment)) {
        return res.status(400).json({ message: "Adjustment must be a valid number" });
      }

      nextStockQty = product.stockQty + numericAdjustment;
      if (nextStockQty < 0) {
        return res.status(400).json({ message: "Stock quantity cannot be negative" });
      }
    } else {
      return res
        .status(400)
        .json({ message: "Provide either stockQty or adjustment to update stock" });
    }

    product.stockQty = nextStockQty;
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

const getProductSummary = async (req, res) => {
  try {
    const [summary] = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          activeProducts: {
            $sum: { $cond: [{ $eq: ["$isActive", true] }, 1, 0] },
          },
          inactiveProducts: {
            $sum: { $cond: [{ $eq: ["$isActive", false] }, 1, 0] },
          },
          lowStockProducts: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$isActive", true] },
                    { $gt: ["$stockQty", 0] },
                    { $lte: ["$stockQty", LOW_STOCK_THRESHOLD] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          outOfStockProducts: {
            $sum: {
              $cond: [
                {
                  $and: [{ $eq: ["$isActive", true] }, { $eq: ["$stockQty", 0] }],
                },
                1,
                0,
              ],
            },
          },
          stockUnits: {
            $sum: {
              $cond: [{ $eq: ["$isActive", true] }, "$stockQty", 0],
            },
          },
          stockRetailValue: {
            $sum: {
              $cond: [
                { $eq: ["$isActive", true] },
                { $multiply: ["$stockQty", "$price"] },
                0,
              ],
            },
          },
          stockCostValue: {
            $sum: {
              $cond: [
                { $eq: ["$isActive", true] },
                { $multiply: ["$stockQty", { $ifNull: ["$costPrice", 0] }] },
                0,
              ],
            },
          },
        },
      },
    ]);

    const lowStockItems = await Product.find({
      isActive: true,
      stockQty: { $lte: LOW_STOCK_THRESHOLD },
    })
      .sort({ stockQty: 1, name: 1 })
      .limit(6)
      .select("name sku stockQty price costPrice");

    res.json({
      threshold: LOW_STOCK_THRESHOLD,
      summary: summary || {
        totalProducts: 0,
        activeProducts: 0,
        inactiveProducts: 0,
        lowStockProducts: 0,
        outOfStockProducts: 0,
        stockUnits: 0,
        stockRetailValue: 0,
        stockCostValue: 0,
      },
      lowStockItems,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  listProducts,
  createProduct,
  updateProduct,
  adjustProductStock,
  deleteProduct,
  getProductSummary,
};
