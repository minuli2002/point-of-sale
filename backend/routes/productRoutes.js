const express = require("express");
const router = express.Router();
const {
	listProducts,
	createProduct,
	updateProduct,
	adjustProductStock,
	deleteProduct,
	getProductSummary,
} = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.get("/", protect, authorize("admin", "manager", "cashier", "customer"), listProducts);
router.get("/summary", protect, authorize("admin", "manager"), getProductSummary);
router.post("/", protect, authorize("admin", "manager"), createProduct);
router.put("/:id", protect, authorize("admin", "manager"), updateProduct);
router.patch("/:id/stock", protect, authorize("admin", "manager"), adjustProductStock);
router.delete("/:id", protect, authorize("admin", "manager"), deleteProduct);

module.exports = router;
