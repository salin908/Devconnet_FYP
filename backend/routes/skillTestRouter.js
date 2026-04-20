import express from 'express';
import {
    getAvailableTechnologies,
    getTestQuestions,
    submitTest,
    getMyTestResults,
    getUserTestResults
} from '../controllers/skillTestController.js';
import { verifyToken, verifyRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route - get available technologies
router.get('/technologies', getAvailableTechnologies);

// Protected routes - require authentication
router.use(verifyToken);

// Get test questions for a technology (developer only)
router.get('/questions/:technology', verifyRole(['developer']), getTestQuestions);

// Submit test answers (developer only)
router.post('/submit', verifyRole(['developer']), submitTest);

// Get my test results (developer only)
router.get('/my-results', verifyRole(['developer']), getMyTestResults);

// Get test results for a specific user (public for authenticated users)
router.get('/results/:userId', getUserTestResults);

export default router;
