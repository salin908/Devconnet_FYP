import express from 'express';
import { initiatePayment, verifyPayment, paymentFailure, getPaymentHistory } from '../controllers/paymentController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Initiate payment for job
router.post('/initiate', initiatePayment);

// Verify payment (eSewa callback)
router.get('/verify', verifyPayment);

// Handle payment failure (eSewa callback)
router.get('/failed', paymentFailure);

// Get payment history
router.get('/history', getPaymentHistory);

export default router;
