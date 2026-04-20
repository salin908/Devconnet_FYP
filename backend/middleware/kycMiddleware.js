import { User } from '../models/UserModel.js';

// Middleware to check if user's KYC is verified
export const requireVerifiedKYC = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Get user's KYC status
        const user = await User.findByPk(userId, {
            attributes: ['id', 'kyc_status']
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if KYC is verified
        if (user.kyc_status !== 'verified') {
            return res.status(403).json({
                message: 'KYC verification required',
                kycStatus: user.kyc_status,
                details: 'You must complete and get your KYC verified before performing this action. Please submit your KYC documents and wait for admin approval.'
            });
        }

        // KYC is verified, proceed
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
