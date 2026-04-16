const Sale = require("../models/Sale");
const Product = require("../models/Product");
const Settings = require("../models/Settings");

const round2 = (num) => Math.round((num + Number.EPSILON) * 100) / 100;

const getActivePercentage = (rules, now) => {
  if (!Array.isArray(rules)) return 0;
  return rules.reduce((sum, rule) => {
    const start = new Date(rule.startDate);
    const end = new Date(rule.endDate);
    return now >= start && now <= end ? sum + Number(rule.percentage || 0) : sum;
  }, 0);
};

const generateInvoiceNo = () => `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

const createSale = async (req, res) => {
  try {
    const { items, paymentMethod, amountReceived, manualDiscountPercentage = 0 } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "At least one item is required" });
    }

    if (!["cash", "card"].includes(paymentMethod)) {
      return res.status(400).json({ message: "Payment method must be cash or card" });
    }

    const productIds = items.map((item) => item.productId);
    const products = await Product.find({ _id: { $in: productIds }, isActive: true });
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    const saleItems = [];
    let subtotal = 0;

    for (const item of items) {
      const qty = Number(item.qty || 0);
      if (qty <= 0) return res.status(400).json({ message: "Quantity must be greater than 0" });

      const product = productMap.get(String(item.productId));
      if (!product) return res.status(400).json({ message: "One or more products are invalid" });
      if (product.stockQty < qty) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }

      const lineTotal = round2(product.price * qty);
      subtotal += lineTotal;

      saleItems.push({
        productId: product._id,
        name: product.name,
        sku: product.sku,
        unitPrice: product.price,
        qty,
        lineTotal,
      });
    }

    subtotal = round2(subtotal);

    const settings = await Settings.findOne();
    const now = new Date();
    const autoDiscountPercentage = getActivePercentage(settings?.discounts, now);
    const taxPercentage = getActivePercentage(settings?.taxes, now);
    const discountPercentage = round2(autoDiscountPercentage + Number(manualDiscountPercentage || 0));

    const discountAmount = round2((subtotal * discountPercentage) / 100);
    const taxableAmount = round2(subtotal - discountAmount);
    const taxAmount = round2((taxableAmount * taxPercentage) / 100);
    const total = round2(taxableAmount + taxAmount);

    let received = Number(amountReceived || 0);
    let changeAmount = 0;

    if (paymentMethod === "card") {
      received = total;
    } else {
      if (received < total) {
        return res.status(400).json({ message: "Received amount is less than total" });
      }
      changeAmount = round2(received - total);
    }

    const sale = await Sale.create({
      invoiceNo: generateInvoiceNo(),
      cashier: req.user._id,
      items: saleItems,
      subtotal,
      discountPercentage,
      discountAmount,
      taxPercentage,
      taxAmount,
      total,
      paymentMethod,
      amountReceived: received,
      changeAmount,
    });

    await Promise.all(
      saleItems.map((item) =>
        Product.findByIdAndUpdate(item.productId, { $inc: { stockQty: -item.qty } })
      )
    );

    res.status(201).json(sale);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getSales = async (req, res) => {
  try {
    const { startDate, endDate, paymentMethod } = req.query;
    const filter = {};

    if (paymentMethod) filter.paymentMethod = paymentMethod;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const sales = await Sale.find(filter)
      .populate("cashier", "name email")
      .sort({ createdAt: -1 })
      .limit(200);

    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDailyReport = async (req, res) => {
  try {
    const day = req.query.date ? new Date(req.query.date) : new Date();
    const start = new Date(day);
    start.setHours(0, 0, 0, 0);
    const end = new Date(day);
    end.setHours(23, 59, 59, 999);

    const [summary] = await Sale.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: null,
          totalSalesAmount: { $sum: "$total" },
          totalTransactions: { $sum: 1 },
          cashSales: {
            $sum: {
              $cond: [{ $eq: ["$paymentMethod", "cash"] }, "$total", 0],
            },
          },
          cardSales: {
            $sum: {
              $cond: [{ $eq: ["$paymentMethod", "card"] }, "$total", 0],
            },
          },
        },
      },
    ]);

    res.json(
      summary || {
        totalSalesAmount: 0,
        totalTransactions: 0,
        cashSales: 0,
        cardSales: 0,
      }
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMonthlyReport = async (req, res) => {
  try {
    const monthRaw = req.query.month;
    const ref = monthRaw ? new Date(`${monthRaw}-01`) : new Date();

    const start = new Date(ref.getFullYear(), ref.getMonth(), 1);
    const end = new Date(ref.getFullYear(), ref.getMonth() + 1, 0, 23, 59, 59, 999);

    const [summary] = await Sale.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: null,
          totalSalesAmount: { $sum: "$total" },
          totalTransactions: { $sum: 1 },
          averageBillValue: { $avg: "$total" },
        },
      },
    ]);

    res.json(
      summary || {
        totalSalesAmount: 0,
        totalTransactions: 0,
        averageBillValue: 0,
      }
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createSale, getSales, getDailyReport, getMonthlyReport };
