import express from 'express';
import { getProfile, updateProfile, getPublicProfile } from '../controllers/profileController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Get user profile
router.get('/', getProfile);

// Update user profile
router.put('/', updateProfile);

// Get public profile
router.get('/user/:userId', getPublicProfile);

export default router;
