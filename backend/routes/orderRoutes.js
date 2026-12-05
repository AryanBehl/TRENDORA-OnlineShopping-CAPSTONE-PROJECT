
import express from "express";

import {
  placeOrder,
  getMyOrders,
  cancelOrder
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, placeOrder);
router.get("/myorders", protect, getMyOrders);
router.put("/cancel/:id", protect, cancelOrder);

export default router;
