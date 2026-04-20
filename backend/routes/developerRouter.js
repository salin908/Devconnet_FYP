import express from 'express';
import { getSkillTestQuestions, submitSkillTest, getAllDevelopers } from '../controllers/developerController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Get skill test questions
router.get('/skill-test', getSkillTestQuestions);

// Submit skill test
router.post('/skill-test', submitSkillTest);

// Get all verified developers
router.get('/', getAllDevelopers);

export default router;
