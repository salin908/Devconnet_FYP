import { Job } from '../models/JobModel.js';
import { User } from '../models/UserModel.js';
import { DeveloperProfile } from '../models/DeveloperProfileModel.js';

// Create a new job (client only)
export const createJob = async (req, res) => {
    try {
        if (req.user.role !== 'client') {
            return res.status(403).json({ message: 'Only clients can create jobs' });
        }

        const { title, description, budget, deadline, target_developer_id } = req.body;

        if (!title || !description) {
            return res.status(400).json({ message: 'Title and description are required' });
        }

        if (!target_developer_id) {
            return res.status(400).json({ message: 'Direct Hire workflow requires a targeted developer ID' });
        }

        // Check if there is already an active job with this specific developer
        const existingJobWithDev = await Job.findOne({
            where: {
                client_id: req.user.id,
                developer_id: target_developer_id,
                status: ['pending_acceptance', 'accepted', 'in_progress']
            }
        });

        if (existingJobWithDev) {
            return res.status(403).json({ message: 'You already have an active or pending job request with this specific developer. Please finish or cancel it before sending a new request.' });
        }

        // Limit client to 2 active jobs at a time
        const activeJobsCount = await Job.count({
            where: {
                client_id: req.user.id,
                status: ['open', 'pending_acceptance', 'accepted', 'in_progress']
            }
        });

        if (activeJobsCount >= 2) {
            return res.status(403).json({ message: 'You have reached the limit of 2 active job requests. Please complete or cancel an existing job before requesting a new one.' });
        }

        const job = await Job.create({
            client_id: req.user.id,
            developer_id: target_developer_id,
            title,
            description,
            budget: budget || 0.00,
            deadline: deadline || null,
            status: 'pending_acceptance',
            payment_status: 'unpaid'
        });

        res.status(201).json({ message: 'Job created successfully', job });
    } catch (error) {
        console.error('Create job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all open jobs (for developers)
export const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.findAll({
            where: { status: 'open', developer_id: null }, // Only public non-targeted jobs
            include: [{ model: User, as: 'client', attributes: ['id', 'username', 'email'] }],
            order: [['created_at', 'DESC']]
        });

        res.json({ jobs });
    } catch (error) {
        console.error('Get all jobs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get single job by ID
export const getJobById = async (req, res) => {
    try {
        const { id } = req.params;
        const job = await Job.findByPk(id, {
            include: [
                { model: User, as: 'client', attributes: ['id', 'username', 'email'] },
                { model: User, as: 'developer', attributes: ['id', 'username', 'email'] }
            ]
        });

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Optional: Ensure user is authorized to view this job (client or target dev, or public)
        if (job.client_id !== req.user.id && job.developer_id !== req.user.id && job.status !== 'open') {
            return res.status(403).json({ message: 'Not authorized to view this private job' });
        }

        res.json({ job });
    } catch (error) {
        console.error('Get job by ID error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get my jobs (client or developer)
export const getMyJobs = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        let jobs;
        if (userRole === 'client') {
            jobs = await Job.findAll({
                where: { client_id: userId },
                include: [
                    { model: User, as: 'developer', attributes: ['id', 'username', 'email'] }
                ],
                order: [['created_at', 'DESC']]
            });
        } else if (userRole === 'developer') {
            jobs = await Job.findAll({
                where: { developer_id: userId },
                include: [
                    { model: User, as: 'client', attributes: ['id', 'username', 'email'] }
                ],
                order: [['created_at', 'DESC']]
            });
        } else {
            return res.status(400).json({ message: 'Invalid user role' });
        }

        res.json({ jobs });
    } catch (error) {
        console.error('Get my jobs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Accept job (client or developer)
export const acceptJob = async (req, res) => {
    try {
        const { id } = req.params;
        const { finalBudget } = req.body;
        const job = await Job.findByPk(id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Verify the user is either the client or the requested/target developer
        if (job.client_id !== req.user.id && job.developer_id !== req.user.id && req.user.role !== 'developer') {
            return res.status(403).json({ message: 'You are not authorized to accept this job' });
        }

        if (job.status !== 'pending_acceptance' && job.status !== 'open') {
            return res.status(400).json({ message: 'Job is not available for acceptance. It may already be accepted.' });
        }

        const updateData = {
            status: 'accepted'
        };

        if (finalBudget) {
            updateData.budget = parseFloat(finalBudget);
        }

        // If a public open job is accepted by a developer, we set their ID
        if (!job.developer_id && req.user.role === 'developer') {
            updateData.developer_id = req.user.id;
        }

        await job.update(updateData);

        // Update developer availability status if developer was assigned
        const targetDevId = updateData.developer_id || job.developer_id;
        if (targetDevId) {
            const devProfile = await DeveloperProfile.findOne({ where: { user_id: targetDevId } });
            if (devProfile) {
                await devProfile.update({ availability_status: 'unavailable' });
            }
        }

        res.json({ message: 'Job accepted successfully', job });
    } catch (error) {
        console.error('Accept job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Reject job (developer only)
export const rejectJob = async (req, res) => {
    try {
        if (req.user.role !== 'developer') {
            return res.status(403).json({ message: 'Only developers can reject jobs' });
        }

        const { id } = req.params;
        const job = await Job.findByPk(id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.developer_id !== req.user.id) {
            return res.status(403).json({ message: 'This job was not assigned to you' });
        }

        if (job.status !== 'pending_acceptance') {
            return res.status(400).json({ message: 'Job cannot be rejected at this stage' });
        }

        await job.update({
            developer_id: null,
            status: 'rejected'
        });

        res.json({ message: 'Job rejected successfully', job });
    } catch (error) {
        console.error('Reject job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Mark job as completed by developer
export const completeDeveloperJob = async (req, res) => {
    try {
        if (req.user.role !== 'developer') {
            return res.status(403).json({ message: 'Only developers can mark work as completed' });
        }

        const { id } = req.params;
        const job = await Job.findByPk(id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.developer_id !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized for this job' });
        }

        if (job.status !== 'in_progress') {
            return res.status(400).json({ message: 'Only in-progress jobs can be marked as completed' });
        }

        await job.update({
            completed_by_developer: true
        });

        // Make developer available again for new jobs
        if (job.developer_id) {
            const devProfile = await DeveloperProfile.findOne({ where: { user_id: job.developer_id } });
            if (devProfile) {
                await devProfile.update({ availability_status: 'available' });
            }
        }

        res.json({ message: 'Work marked as completed. You are now available for new offers. Waiting for client confirmation.', job });
    } catch (error) {
        console.error('Developer complete job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Confirm job completion (client only)
export const confirmCompletion = async (req, res) => {
    try {
        if (req.user.role !== 'client') {
            return res.status(403).json({ message: 'Only clients can confirm completion' });
        }

        const { id } = req.params;
        const job = await Job.findByPk(id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.client_id !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (job.payment_status !== 'paid_escrow') {
            return res.status(400).json({ message: 'Payment must be made before confirming completion' });
        }

        if (!job.completed_by_developer) {
            return res.status(403).json({ message: 'Developer has not yet marked the work as finished' });
        }

        await job.update({
            confirmed_by_client: true,
            status: 'completed',
            completed_at: new Date()
        });

        // Make developer available again
        if (job.developer_id) {
            const devProfile = await DeveloperProfile.findOne({ where: { user_id: job.developer_id } });
            if (devProfile) {
                await devProfile.update({ availability_status: 'available' });
            }
        }

        res.json({ message: 'Job completion confirmed. Payment pending admin release.', job });
    } catch (error) {
        console.error('Confirm completion error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Cancel job
export const cancelJob = async (req, res) => {
    try {
        const { id } = req.params;
        const job = await Job.findByPk(id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Only client or assigned developer can cancel
        if (job.client_id !== req.user.id && job.developer_id !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (job.payment_status === 'paid_escrow') {
            return res.status(400).json({ message: 'Cannot cancel job with payment in escrow. Contact admin.' });
        }

        await job.update({ status: 'cancelled' });

        // Make developer available again
        if (job.developer_id) {
            const devProfile = await DeveloperProfile.findOne({ where: { user_id: job.developer_id } });
            if (devProfile) {
                await devProfile.update({ availability_status: 'available' });
            }
        }

        res.json({ message: 'Job cancelled successfully', job });
    } catch (error) {
        console.error('Cancel job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update job budget (client only, pre-payment)
export const updateJobBudget = async (req, res) => {
    try {
        if (req.user.role !== 'client') {
            return res.status(403).json({ message: 'Only clients can update the budget' });
        }

        const { id } = req.params;
        const { budget } = req.body;

        if (!budget || isNaN(parseFloat(budget))) {
            return res.status(400).json({ message: 'A valid budget amount is required' });
        }

        const job = await Job.findByPk(id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.client_id !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to edit this job' });
        }

        if (job.payment_status === 'paid_escrow' || job.payment_status === 'released') {
            return res.status(400).json({ message: 'Cannot edit budget after payment has been processed' });
        }

        await job.update({ budget: parseFloat(budget) });

        res.json({ message: 'Job budget updated successfully', job });
    } catch (error) {
        console.error('Update budget error:', error);
        res.status(500).json({ message: 'Server error while updating budget' });
    }
};
