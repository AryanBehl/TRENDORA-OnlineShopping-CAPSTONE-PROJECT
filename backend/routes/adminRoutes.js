import express from "express";

import {
  getAllOrders,
  updateOrderStatus,
  getDashboardStats
} from "../controllers/adminController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require Admin authentication
router.use(protect, adminOnly);

router.get("/orders", getAllOrders);

router.put("/orders/:id/status", updateOrderStatus);

router.get("/dashboard", getDashboardStats);

export default router;