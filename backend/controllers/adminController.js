import { User } from '../models/UserModel.js';
import { KYC } from '../models/KYCModel.js';
import { Job } from '../models/JobModel.js';
import { Payment } from '../models/PaymentModel.js';

// Get all users (admin only)
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'username', 'email', 'role', 'is_active', 'created_at'],
            include: [
                { model: KYC, as: 'kyc', attributes: ['status'] }
            ],
            order: [['created_at', 'DESC']]
        });

        res.json({ users });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get pending KYC submissions
export const getPendingKYCs = async (req, res) => {
    try {
        const pendingKYCs = await KYC.findAll({
            where: { status: 'pending' },
            include: [
                { model: User, as: 'user', attributes: ['id', 'username', 'email', 'role'] }
            ],
            order: [['created_at', 'ASC']]
        });

        res.json({ kycs: pendingKYCs });
    } catch (error) {
        console.error('Get pending KYCs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Approve KYC
export const approveKYC = async (req, res) => {
    try {
        const { id } = req.params;

        const kyc = await KYC.findByPk(id);
        if (!kyc) {
            return res.status(404).json({ message: 'KYC not found' });
        }

        await kyc.update({
            status: 'approved',
            reviewed_by: req.user.id,
            reviewed_at: new Date()
        });

        // Sync to User table
        const user = await User.findByPk(kyc.user_id);
        if (user) {
            await user.update({ kyc_status: 'verified' });
        }

        res.json({ message: 'KYC approved successfully', kyc });
    } catch (error) {
        console.error('Approve KYC error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Reject KYC
export const rejectKYC = async (req, res) => {
    try {
        const { id } = req.params;
        const { admin_notes } = req.body;

        if (!admin_notes) {
            return res.status(400).json({ message: 'Rejection reason is required' });
        }

        const kyc = await KYC.findByPk(id);
        if (!kyc) {
            return res.status(404).json({ message: 'KYC not found' });
        }

        await kyc.update({
            status: 'rejected',
            admin_notes,
            reviewed_by: req.user.id,
            reviewed_at: new Date()
        });

        // Sync to User table
        const user = await User.findByPk(kyc.user_id);
        if (user) {
            await user.update({ kyc_status: 'rejected' });
        }

        res.json({ message: 'KYC rejected', kyc });
    } catch (error) {
        console.error('Reject KYC error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Suspend user
export const suspendUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.role === 'admin') {
            return res.status(400).json({ message: 'Cannot suspend admin users' });
        }

        await user.update({ is_active: false });

        res.json({ message: 'User suspended successfully', user });
    } catch (error) {
        console.error('Suspend user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Activate user
export const activateUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        await user.update({ is_active: true });

        res.json({ message: 'User activated successfully', user });
    } catch (error) {
        console.error('Activate user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get pending payment releases
export const getPendingPayments = async (req, res) => {
    try {
        const pendingPayments = await Payment.findAll({
            where: { status: 'held' },
            include: [
                {
                    model: Job,
                    as: 'job',
                    where: { confirmed_by_client: true },
                    include: [
                        { model: User, as: 'client', attributes: ['id', 'username', 'email'] },
                        { model: User, as: 'developer', attributes: ['id', 'username', 'email'] }
                    ]
                },
                { model: User, as: 'payer', attributes: ['id', 'username'] },
                { model: User, as: 'payee', attributes: ['id', 'username'] }
            ],
            order: [['created_at', 'ASC']]
        });

        res.json({ payments: pendingPayments });
    } catch (error) {
        console.error('Get pending payments error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Release payment to developer
export const releasePayment = async (req, res) => {
    try {
        const { id } = req.params;

        const payment = await Payment.findByPk(id, {
            include: [{ model: Job, as: 'job' }]
        });

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        if (payment.status !== 'held') {
            return res.status(400).json({ message: 'Payment is not in escrow' });
        }

        if (!payment.job.confirmed_by_client) {
            return res.status(400).json({ message: 'Job completion not confirmed by client' });
        }

        await payment.update({
            status: 'released',
            released_by: req.user.id,
            released_at: new Date()
        });

        await payment.job.update({
            payment_status: 'released'
        });

        res.json({ message: 'Payment released successfully', payment });
    } catch (error) {
        console.error('Release payment error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all jobs for administration monitoring
export const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.findAll({
            include: [
                { model: User, as: 'client', attributes: ['id', 'username', 'email'] },
                { model: User, as: 'developer', attributes: ['id', 'username', 'email'] }
            ],
            order: [['created_at', 'DESC']]
        });
        res.json({ jobs });
    } catch (error) {
        console.error('Get all jobs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Cancel/Delete a job forcefully by Admin
export const cancelJob = async (req, res) => {
    try {
        const { id } = req.params;
        const job = await Job.findByPk(id);
        
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        await job.update({ status: 'cancelled' });
        
        res.json({ message: 'Job cancelled successfully', job });
    } catch (error) {
        console.error('Cancel job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
