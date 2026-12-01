import express from "express";
import { createOrder, verifyPayment, handleWebhook, getPaymentStatus, getPaymentHistory, createRefund, reconcileRefund } from "../controllers/payment.controller";
import { authenticateUser } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/create-order", authenticateUser, createOrder);
router.post("/verify", authenticateUser, verifyPayment);
router.post("/webhook", handleWebhook);
router.get("/status/:orderId", authenticateUser, getPaymentStatus);
router.get("/history", authenticateUser, getPaymentHistory);
router.post("/refund", authenticateUser, createRefund);
router.post("/refund/:refundId/reconcile", authenticateUser, reconcileRefund);

export default router;