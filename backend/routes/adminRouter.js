import express from 'express';
import {
    getAllUsers,
    getPendingKYCs,
    approveKYC,
    rejectKYC,
    suspendUser,
    activateUser,
    getPendingPayments,
    releasePayment,
    getAllJobs,
    cancelJob
} from '../controllers/adminController.js';
import { verifyToken, verifyRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(verifyToken);
router.use(verifyRole(['admin']));

// User management
router.get('/users', getAllUsers);
router.put('/users/:id/suspend', suspendUser);
router.put('/users/:id/activate', activateUser);

// KYC management
router.get('/kyc/pending', getPendingKYCs);
router.put('/kyc/:id/approve', approveKYC);
router.put('/kyc/:id/reject', rejectKYC);

// Payment management
router.get('/payments/pending', getPendingPayments);
router.put('/payments/:id/release', releasePayment);

// Job Moderation
router.get('/jobs', getAllJobs);
router.put('/jobs/:id/cancel', cancelJob);

export default router;
