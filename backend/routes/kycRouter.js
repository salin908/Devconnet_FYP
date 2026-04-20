import express from 'express';
import { submitKYC, getKYCStatus } from '../controllers/kycController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

import { uploadKYC } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Submit KYC supporting complex image multiform uploads
router.post(
    '/submit', 
    uploadKYC.fields([
        { name: 'front_photo', maxCount: 1 },
        { name: 'back_photo', maxCount: 1 },
        { name: 'passport_photo', maxCount: 1 }
    ]), 
    submitKYC
);

// Get KYC status
router.get('/status', getKYCStatus);

export default router;
