import { ClientProfile } from '../models/ClientProfileModel.js';
import { DeveloperProfile } from '../models/DeveloperProfileModel.js';
import { User } from '../models/UserModel.js';
import { SkillTest } from '../models/SkillTestModel.js';

// Get user profile (client or developer)
export const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        let profile;
        if (userRole === 'client') {
            profile = await ClientProfile.findOne({
                where: { user_id: userId },
                include: [{ model: User, as: 'user', attributes: ['id', 'email', 'username', 'role', 'kyc_status'] }]
            });
            if (profile) {
                profile = profile.toJSON();
            } else {
                profile = { user_id: userId, user: req.user };
            }
        } else if (userRole === 'developer') {
            profile = await DeveloperProfile.findOne({
                where: { user_id: userId },
                include: [{ model: User, as: 'user', attributes: ['id', 'email', 'username', 'role', 'kyc_status'] }]
            });

            // ALWAYS get skill test scores for developer (even if they haven't saved their profile yet)
            const skillTests = await SkillTest.findAll({
                where: { user_id: userId },
                attributes: ['technology', 'score', 'total_questions', 'passed', 'created_at'],
                order: [['created_at', 'DESC']]
            });

            // Get best scores for each technology
            const bestScores = {};
            skillTests.forEach(test => {
                const tech = test.technology;
                if (!bestScores[tech] || test.score > bestScores[tech].score) {
                    bestScores[tech] = {
                        technology: test.technology,
                        score: test.score,
                        totalQuestions: test.total_questions,
                        percentage: ((test.score / test.total_questions) * 100).toFixed(2),
                        passed: test.passed
                    };
                }
            });

            if (profile) {
                profile = profile.toJSON();
                
                // Auto-merge passed skills into the profile's skills array
                let existingSkills = profile.skills;
                if (typeof existingSkills === 'string') {
                    try { existingSkills = JSON.parse(existingSkills); } catch(e) { existingSkills = []; }
                }
                if (!Array.isArray(existingSkills)) existingSkills = [];
                
                const passedSkills = Object.values(bestScores)
                    .filter(s => s.passed)
                    .map(s => s.technology);
                
                profile.skills = [...new Set([...existingSkills, ...passedSkills])];
            } else {
                profile = { user_id: userId, user: req.user };
            }
            profile.skillTestScores = Object.values(bestScores);
        } else {
            return res.status(400).json({ message: 'Invalid user role' });
        }

        // Note: Removed the 404 response for clients without a profile
        // so that the frontend can gracefully populate the username and email 
        // fields based on the user record.

        res.json({ profile });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update user profile
export const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;
        const body = req.body || {}; // Fallback to prevent 500 error on missing body

        if (body.username) {
            await User.update({ username: body.username }, { where: { id: userId } });
        }

        if (userRole === 'client') {
            const { company_name, phone, whatsapp_number, address, bio } = body;

            let profile = await ClientProfile.findOne({ where: { user_id: userId } });

            if (!profile) {
                // Create profile if doesn't exist
                profile = await ClientProfile.create({
                    user_id: userId,
                    company_name,
                    phone,
                    whatsapp_number,
                    address,
                    bio
                });
            } else {
                // Update existing profile
                await profile.update({ company_name, phone, whatsapp_number, address, bio });
            }

            const updatedUser = await User.findByPk(userId, { attributes: ['id', 'username', 'email', 'role', 'kyc_status'] });
            res.json({ message: 'Profile updated successfully', profile, user: updatedUser });

        } else if (userRole === 'developer') {
            const { experience_years, skills, bio, hourly_rate, phone, whatsapp_number, address, work_preference, availability_status, service_radius, latitude, longitude } = body;

            let profile = await DeveloperProfile.findOne({ where: { user_id: userId } });

            if (!profile) {
                // Create profile if doesn't exist
                profile = await DeveloperProfile.create({
                    user_id: userId,
                    experience_years: experience_years || 0,
                    skills: skills || [],
                    bio,
                    hourly_rate,
                    phone,
                    whatsapp_number,
                    address,
                    work_preference,
                    availability_status,
                    service_radius,
                    latitude,
                    longitude
                });
            } else {
                // Update existing profile
                await profile.update({ experience_years, skills, bio, hourly_rate, phone, whatsapp_number, address, work_preference, availability_status, service_radius, latitude, longitude });
            }

            // Sync tests passed before profile creation
            const passedTests = await SkillTest.findAll({ where: { user_id: userId, passed: true } });
            if (passedTests.length > 0) {
                const bestScore = Math.max(...passedTests.map(t => t.score));
                await profile.update({
                    skill_test_passed: true,
                    is_verified: true,
                    skill_test_score: bestScore
                });
            }

            const updatedUser = await User.findByPk(userId, { attributes: ['id', 'username', 'email', 'role', 'kyc_status'] });
            res.json({ message: 'Profile updated successfully', profile, user: updatedUser });

        } else {
            return res.status(400).json({ message: 'Invalid user role' });
        }
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get public profile of any user by ID
export const getPublicProfile = async (req, res) => {
    try {
        const { userId } = req.params;
        const targetUser = await User.findByPk(userId, { attributes: ['id', 'email', 'username', 'role', 'kyc_status'] });

        if (!targetUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        let profileData = {};
        
        if (targetUser.role.toLowerCase() === 'client') {
            profileData = await ClientProfile.findOne({ where: { user_id: userId } });
            return res.json({ user: targetUser, clientProfile: profileData });
        } else if (targetUser.role.toLowerCase() === 'developer') {
            profileData = await DeveloperProfile.findOne({ where: { user_id: userId } });
            
            // Get skill test scores
            let skillTestScores = [];
            const skillTests = await SkillTest.findAll({
                where: { user_id: userId },
                attributes: ['technology', 'score', 'total_questions', 'passed', 'created_at'],
                order: [['created_at', 'DESC']]
            });
            
            const bestScores = {};
            skillTests.forEach(test => {
                const tech = test.technology;
                if (!bestScores[tech] || test.score > bestScores[tech].score) {
                    bestScores[tech] = {
                        technology: test.technology,
                        score: test.score,
                        totalQuestions: test.total_questions,
                        percentage: ((test.score / test.total_questions) * 100).toFixed(2),
                        passed: test.passed
                    };
                }
            });
            
            skillTestScores = Object.values(bestScores);
            
            if (profileData) {
                // Auto-merge passed skills into the public profile's skills array too
                profileData = profileData.toJSON ? profileData.toJSON() : profileData;
                let existingSkills = profileData.skills;
                if (typeof existingSkills === 'string') {
                    try { existingSkills = JSON.parse(existingSkills); } catch(e) { existingSkills = []; }
                }
                if (!Array.isArray(existingSkills)) existingSkills = [];
                
                const passedSkills = skillTestScores
                    .filter(s => s.passed)
                    .map(s => s.technology);
                
                profileData.skills = [...new Set([...existingSkills, ...passedSkills])];
            }

            return res.json({ user: targetUser, developerProfile: profileData, skillTestScores });
        } else {
            return res.json({ user: targetUser });
        }
    } catch (error) {
        console.error('Get public profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
