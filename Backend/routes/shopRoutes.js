import express from "express";
import {
  registerShop,
  loginShop,
  getShopByShopId,
  regenerateQRCode,
  getQueueStatus,
  joinQueue,
  cancelToken,
  nextCustomer,
  resetQueue,
  getQueueCustomers,
} from "../controllers/shopController.js";
import { protectShop } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerShop);
router.post("/login", loginShop);
router.get("/:shopId/queue", getQueueStatus);
router.post("/:shopId/join-queue", joinQueue);
router.post("/:shopId/cancel-token", cancelToken);
router.get("/:shopId", getShopByShopId);

// Protected routes (shop owner)
router.post("/:shopId/regenerate-qr", protectShop, regenerateQRCode);
router.post("/:shopId/next-customer", protectShop, nextCustomer);
router.post("/:shopId/reset-queue", protectShop, resetQueue);
router.get("/:shopId/customers", protectShop, getQueueCustomers);

export default router;
