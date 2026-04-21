const Sale = require("../models/Sale");
const Product = require("../models/Product");
const Settings = require("../models/Settings");

const round2 = (num) => Math.round((num + Number.EPSILON) * 100) / 100;
const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date) => {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
};

const endOfDay = (date) => {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
};

const getSummaryDefaults = () => ({
  totalSalesAmount: 0,
  totalTransactions: 0,
  cashSales: 0,
  cardSales: 0,
  totalProfit: 0,
  totalUnitsSold: 0,
  averageBillValue: 0,
});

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
      const costPrice = round2(Number(product.costPrice || 0));
      const costTotal = round2(costPrice * qty);
      subtotal += lineTotal;

      saleItems.push({
        productId: product._id,
        name: product.name,
        sku: product.sku,
        unitPrice: product.price,
        costPrice,
        qty,
        lineTotal,
        costTotal,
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
    const totalCost = round2(
      saleItems.reduce((sum, item) => sum + Number(item.costTotal || 0), 0)
    );
    const grossProfit = round2(taxableAmount - totalCost);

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
      totalCost,
      grossProfit,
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
    const start = startOfDay(day);
    const end = endOfDay(day);

    const [summary] = await Sale.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $project: {
          total: 1,
          paymentMethod: 1,
          grossProfit: { $ifNull: ["$grossProfit", 0] },
          unitsSold: { $sum: "$items.qty" },
        },
      },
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
          totalProfit: { $sum: "$grossProfit" },
          totalUnitsSold: { $sum: "$unitsSold" },
          averageBillValue: { $avg: "$total" },
        },
      },
    ]);

    res.json(summary || getSummaryDefaults());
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
        $project: {
          total: 1,
          paymentMethod: 1,
          grossProfit: { $ifNull: ["$grossProfit", 0] },
          unitsSold: { $sum: "$items.qty" },
        },
      },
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
          averageBillValue: { $avg: "$total" },
          totalProfit: { $sum: "$grossProfit" },
          totalUnitsSold: { $sum: "$unitsSold" },
        },
      },
    ]);

    res.json(summary || getSummaryDefaults());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDashboardReport = async (req, res) => {
  try {
    const requestedDays = Number(req.query.days || 7);
    const periodDays = Number.isFinite(requestedDays)
      ? Math.min(Math.max(Math.round(requestedDays), 1), 90)
      : 7;

    const today = new Date();
    const start = startOfDay(new Date(today.getTime() - (periodDays - 1) * DAY_MS));
    const end = endOfDay(today);

    const [salesSummaryRaw] = await Sale.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $project: {
          total: 1,
          paymentMethod: 1,
          grossProfit: { $ifNull: ["$grossProfit", 0] },
          unitsSold: { $sum: "$items.qty" },
        },
      },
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
          totalProfit: { $sum: "$grossProfit" },
          totalUnitsSold: { $sum: "$unitsSold" },
          averageBillValue: { $avg: "$total" },
        },
      },
    ]);

    const salesTrendRaw = await Sale.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          sales: { $sum: "$total" },
          profit: { $sum: { $ifNull: ["$grossProfit", 0] } },
          transactions: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const salesTrendMap = new Map(salesTrendRaw.map((entry) => [entry._id, entry]));
    const salesTrend = Array.from({ length: periodDays }, (_, index) => {
      const date = startOfDay(new Date(start.getTime() + index * DAY_MS));
      const isoDate = date.toISOString().slice(0, 10);
      const existing = salesTrendMap.get(isoDate);

      return {
        date: isoDate,
        sales: round2(existing?.sales || 0),
        profit: round2(existing?.profit || 0),
        transactions: existing?.transactions || 0,
      };
    });

    const topProducts = await Sale.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          name: { $first: "$items.name" },
          sku: { $first: "$items.sku" },
          qtySold: { $sum: "$items.qty" },
          revenue: { $sum: "$items.lineTotal" },
          cost: { $sum: { $ifNull: ["$items.costTotal", 0] } },
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          sku: 1,
          qtySold: 1,
          revenue: 1,
          grossProfit: { $subtract: ["$revenue", "$cost"] },
        },
      },
      { $sort: { qtySold: -1, revenue: -1 } },
      { $limit: 5 },
    ]);

    const recentSales = await Sale.find({ createdAt: { $gte: start, $lte: end } })
      .populate("cashier", "name")
      .sort({ createdAt: -1 })
      .limit(6)
      .select("invoiceNo total grossProfit paymentMethod createdAt");

    const [inventorySummaryRaw] = await Product.aggregate([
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
                    { $lte: ["$stockQty", 5] },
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

    const lowStockProducts = await Product.find({
      isActive: true,
      stockQty: { $lte: 5 },
    })
      .sort({ stockQty: 1, name: 1 })
      .limit(6)
      .select("name sku stockQty price costPrice");

    res.json({
      periodDays,
      salesSummary: salesSummaryRaw || getSummaryDefaults(),
      inventorySummary: inventorySummaryRaw || {
        totalProducts: 0,
        activeProducts: 0,
        inactiveProducts: 0,
        lowStockProducts: 0,
        outOfStockProducts: 0,
        stockUnits: 0,
        stockRetailValue: 0,
        stockCostValue: 0,
      },
      salesTrend,
      topProducts,
      lowStockProducts,
      recentSales,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createSale,
  getSales,
  getDailyReport,
  getMonthlyReport,
  getDashboardReport,
};
