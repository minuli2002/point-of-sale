const express = require("express");
const router = express.Router();
const {
  getSettings, updateStoreInfo,
  addDiscount, deleteDiscount,
  addTax, deleteTax
} = require("../controllers/settingsController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.get("/", protect, authorize("admin"), getSettings);
router.put("/store", protect, authorize("admin"), updateStoreInfo);
router.post("/discount", protect, authorize("admin"), addDiscount);
router.delete("/discount/:id", protect, authorize("admin"), deleteDiscount);
router.post("/tax", protect, authorize("admin"), addTax);
router.delete("/tax/:id", protect, authorize("admin"), deleteTax);

module.exports = router;