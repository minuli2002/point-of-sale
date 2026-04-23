const express = require("express");
const router = express.Router();
const {
  createSale,
  getSales,
  getDailyReport,
  getMonthlyReport,
  getDashboardReport,
} = require("../controllers/salesController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.post("/", protect, authorize("cashier", "admin", "manager"), createSale);
router.get("/", protect, authorize("cashier", "admin", "manager"), getSales);
router.get("/reports/dashboard", protect, authorize("admin", "manager", "cashier"), getDashboardReport);
router.get("/reports/daily", protect, authorize("cashier", "admin", "manager"), getDailyReport);
router.get("/reports/monthly", protect, authorize("cashier", "admin", "manager"), getMonthlyReport);

module.exports = router;
