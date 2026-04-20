import { DeveloperProfile } from '../models/DeveloperProfileModel.js';
import { SkillTest } from '../models/SkillTestModel.js';
import { User } from '../models/UserModel.js';
import { KYC } from '../models/KYCModel.js';

// Hardcoded skill test questions (simple for FYP)
const SKILL_TEST_QUESTIONS = [
    {
        id: 1,
        question: 'What does HTML stand for?',
        options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language'],
        correct: 0
    },
    {
        id: 2,
        question: 'Which language is used for styling web pages?',
        options: ['HTML', 'CSS', 'JavaScript', 'Python'],
        correct: 1
    },
    {
        id: 3,
        question: 'What does CSS stand for?',
        options: ['Creative Style Sheets', 'Cascading Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'],
        correct: 1
    },
    {
        id: 4,
        question: 'Which is a JavaScript framework?',
        options: ['Django', 'Laravel', 'React', 'Flask'],
        correct: 2
    },
    {
        id: 5,
        question: 'What is the purpose of Git?',
        options: ['Database management', 'Version control', 'Web hosting', 'Code compilation'],
        correct: 1
    },
    {
        id: 6,
        question: 'Which HTTP method is used to retrieve data?',
        options: ['POST', 'PUT', 'GET', 'DELETE'],
        correct: 2
    },
    {
        id: 7,
        question: 'What does API stand for?',
        options: ['Application Programming Interface', 'Advanced Programming Interface', 'Application Process Integration', 'Automated Programming Interface'],
        correct: 0
    },
    {
        id: 8,
        question: 'Which database is SQL-based?',
        options: ['MongoDB', 'MySQL', 'Redis', 'Cassandra'],
        correct: 1
    },
    {
        id: 9,
        question: 'What is Node.js?',
        options: ['A database', 'A JavaScript runtime', 'A CSS framework', 'A web browser'],
        correct: 1
    },
    {
        id: 10,
        question: 'Which symbol is used for comments in JavaScript?',
        options: ['#', '//', '<!--', '/*'],
        correct: 1
    }
];

const PASSING_SCORE = 6; // Need 6/10 to pass

// Get skill test questions
export const getSkillTestQuestions = async (req, res) => {
    try {
        if (req.user.role !== 'developer') {
            return res.status(403).json({ message: 'Only developers can take skill tests' });
        }

        // Return questions without correct answers
        const questions = SKILL_TEST_QUESTIONS.map(q => ({
            id: q.id,
            question: q.question,
            options: q.options
        }));

        res.json({ questions, total: questions.length, passingScore: PASSING_SCORE });
    } catch (error) {
        console.error('Get skill test questions error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Submit skill test
export const submitSkillTest = async (req, res) => {
    try {
        if (req.user.role !== 'developer') {
            return res.status(403).json({ message: 'Only developers can submit skill tests' });
        }

        const { answers } = req.body; // answers is an object: { questionId: selectedOption }

        if (!answers || typeof answers !== 'object') {
            return res.status(400).json({ message: 'Invalid answers format' });
        }

        // Calculate score
        let score = 0;
        SKILL_TEST_QUESTIONS.forEach(q => {
            if (answers[q.id] === q.correct) {
                score++;
            }
        });

        const passed = score >= PASSING_SCORE;

        // Save test result
        const skillTest = await SkillTest.create({
            user_id: req.user.id,
            score,
            total_questions: SKILL_TEST_QUESTIONS.length,
            passed,
            answers
        });

        // Update developer profile
        await DeveloperProfile.update(
            {
                skill_test_score: score,
                skill_test_passed: passed,
                is_verified: passed
            },
            { where: { user_id: req.user.id } }
        );

        res.json({
            message: passed ? 'Congratulations! You passed the skill test.' : 'You did not pass. Please try again.',
            score,
            total: SKILL_TEST_QUESTIONS.length,
            passed,
            passingScore: PASSING_SCORE
        });
    } catch (error) {
        console.error('Submit skill test error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all verified developers
export const getAllDevelopers = async (req, res) => {
    try {
        const profiles = await DeveloperProfile.findAll({
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'username', 'email', 'kyc_status'],
                    include: [
                        {
                            model: KYC,
                            as: 'kyc',
                            required: false,
                            attributes: ['status']
                        }
                    ]
                }
            ]
        });

        // Fetch passed skill tests to merge verified skills dynamically
        const passedTestsPromises = profiles.map(async (profile) => {
            const tests = await SkillTest.findAll({
                where: { user_id: profile.user_id, passed: true },
                attributes: ['technology']
            });
            return {
                profileId: profile.id,
                passedSkills: [...new Set(tests.map(t => t.technology))]
            };
        });
        const dynamicSkillsMap = await Promise.all(passedTestsPromises);

        // Flatten the data for BrowseDevelopers.jsx and filter unverified
        const developers = profiles
            .filter(profile => {
                const kycStatus = profile.user?.kyc?.status?.toLowerCase();
                const userKycStatus = profile.user?.kyc_status?.toLowerCase();
                const isKycVerified = kycStatus === 'verified' || kycStatus === 'approved' || userKycStatus === 'verified' || userKycStatus === 'approved';
                return isKycVerified && (profile.is_verified || profile.skill_test_passed);
            })
            .map(profile => {
                const dynamicData = dynamicSkillsMap.find(d => d.profileId === profile.id);
                const verifiedSkills = dynamicData ? dynamicData.passedSkills : [];
                
                let fallbackSkills = [];
                try {
                    let parsed = typeof profile.skills === 'string' ? JSON.parse(profile.skills) : profile.skills;
                    if (typeof parsed === 'string') parsed = JSON.parse(parsed);
                    fallbackSkills = Array.isArray(parsed) ? parsed : (typeof parsed === 'string' ? parsed.split(',').map(s=>s.trim()) : []);
                } catch(e) {
                    fallbackSkills = typeof profile.skills === 'string' ? profile.skills.split(',').map(s=>s.trim()) : [];
                }
                
                return {
                    id: profile.user?.id || profile.id, // We need to use user ID for messaging and hiring
                    username: profile.user?.username || 'Unknown',
                    email: profile.user?.email || 'No email',
                    kyc: profile.user?.kyc || { status: profile.user?.kyc_status === 'verified' || profile.user?.kyc_status === 'approved' ? 'verified' : 'Pending' },
                    profileId: profile.id,
                    skill_test_score: profile.skill_test_score,
                    is_verified: profile.is_verified,
                    title: profile.professional_title || profile.title,
                    skills: [...new Set([...fallbackSkills, ...verifiedSkills])], // Merged verified skills
                    hourly_rate: profile.hourly_rate,
                    location: profile.location || profile.address,
                    availability_status: profile.availability_status
                };
            });

        res.json({ developers });
    } catch (error) {
        console.error('Get all developers error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
