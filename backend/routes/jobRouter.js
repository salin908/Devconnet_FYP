import express from 'express';
import { createJob, getAllJobs, getMyJobs, getJobById, acceptJob, rejectJob, completeDeveloperJob, confirmCompletion, cancelJob, updateJobBudget } from '../controllers/jobController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { requireVerifiedKYC } from '../middleware/kycMiddleware.js';
import { requireSkillVerification } from '../middleware/skillMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Create job (client only) - temporarily skipping KYC verification for testing
router.post('/', createJob);

// Get all open jobs
router.get('/', getAllJobs);

// Get my jobs
router.get('/my', getMyJobs);

// Get single job by id
router.get('/:id', getJobById);

// Accept job (developer only) - temporarily skipping KYC and Skill verification for testing
router.put('/:id/accept', acceptJob);

// Reject job (developer only) - temporarily skipping KYC verification
router.put('/:id/reject', rejectJob);

// Developer marks job as completed
router.put('/:id/complete-developer', completeDeveloperJob);

// Confirm job completion (client only)
router.put('/:id/confirm', confirmCompletion);

// Cancel job
router.put('/:id/cancel', cancelJob);

// Update Job Budget (client only, pre-payment)
router.put('/:id/budget', updateJobBudget);

export default router;
