import express from 'express';
import { submitRating, getUserRatings } from '../controllers/ratingController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Submit rating
router.post('/', submitRating);

// Get user ratings
router.get('/:userId', getUserRatings);

export default router;
