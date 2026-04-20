import { SkillTest } from '../models/SkillTestModel.js';

// Middleware to check if developer has passed at least one skill test
export const requireSkillVerification = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Ensure user is a developer
        if (req.user.role !== 'developer') {
            return res.status(403).json({ message: 'Only developers require skill verification' });
        }

        // Check if developer has passed any skill test
        const passedTests = await SkillTest.count({
            where: {
                user_id: userId,
                passed: true
            }
        });

        if (passedTests === 0) {
            return res.status(403).json({
                message: 'Skill verification required',
                details: 'You must pass at least one skill test before accepting jobs or receiving payments.'
            });
        }

        // Skill is verified, proceed
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
