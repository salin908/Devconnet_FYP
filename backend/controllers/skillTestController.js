import { SkillTest } from '../models/SkillTestModel.js';
import { User } from '../models/UserModel.js';
import { DeveloperProfile } from '../models/DeveloperProfileModel.js';
import { skillTestQuestions, PASSING_SCORE, TOTAL_QUESTIONS, AVAILABLE_TECHNOLOGIES } from '../config/skillTestQuestions.js';

// Get available technologies
export const getAvailableTechnologies = async (req, res) => {
    try {
        res.json({
            technologies: AVAILABLE_TECHNOLOGIES,
            totalQuestions: TOTAL_QUESTIONS,
            passingScore: PASSING_SCORE
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get test questions for a specific technology
export const getTestQuestions = async (req, res) => {
    try {
        const { technology } = req.params;

        // Validate technology
        if (!AVAILABLE_TECHNOLOGIES.includes(technology)) {
            return res.status(400).json({
                message: 'Invalid technology',
                availableTechnologies: AVAILABLE_TECHNOLOGIES
            });
        }

        // Get questions for the technology (without correct answers)
        const questions = skillTestQuestions[technology].map(q => ({
            id: q.id,
            question: q.question,
            options: q.options
        }));

        res.json({
            technology,
            questions,
            totalQuestions: TOTAL_QUESTIONS,
            passingScore: PASSING_SCORE
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Submit test and calculate score
export const submitTest = async (req, res) => {
    try {
        const { technology, answers } = req.body;
        const userId = req.user.id;

        // Validate technology
        if (!AVAILABLE_TECHNOLOGIES.includes(technology)) {
            return res.status(400).json({
                message: 'Invalid technology',
                availableTechnologies: AVAILABLE_TECHNOLOGIES
            });
        }

        // Validate answers
        if (!answers || !Array.isArray(answers) || answers.length !== TOTAL_QUESTIONS) {
            return res.status(400).json({
                message: `Please answer all ${TOTAL_QUESTIONS} questions`
            });
        }

        // Calculate score
        const questions = skillTestQuestions[technology];
        let score = 0;

        answers.forEach((answer, index) => {
            if (answer === questions[index].correctAnswer) {
                score++;
            }
        });

        const passed = score >= PASSING_SCORE;

        // Save test result
        const testResult = await SkillTest.create({
            user_id: userId,
            technology,
            score,
            total_questions: TOTAL_QUESTIONS,
            passed,
            answers: answers
        });

        if (passed) {
            await DeveloperProfile.update(
                { is_verified: true, skill_test_passed: true, skill_test_score: score },
                { where: { user_id: userId } }
            );
        }

        res.status(201).json({
            message: passed ? 'Congratulations! You passed the test!' : 'Test completed. Keep practicing!',
            result: {
                id: testResult.id,
                technology,
                score,
                totalQuestions: TOTAL_QUESTIONS,
                percentage: ((score / TOTAL_QUESTIONS) * 100).toFixed(2),
                passed,
                passingScore: PASSING_SCORE
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get user's test results
export const getMyTestResults = async (req, res) => {
    try {
        const userId = req.user.id;

        const results = await SkillTest.findAll({
            where: { user_id: userId },
            attributes: ['id', 'technology', 'score', 'total_questions', 'passed', 'created_at'],
            order: [['created_at', 'DESC']]
        });

        // Group by technology and get best score for each
        const bestScores = {};
        results.forEach(result => {
            const tech = result.technology;
            if (!bestScores[tech] || result.score > bestScores[tech].score) {
                bestScores[tech] = {
                    technology: result.technology,
                    score: result.score,
                    totalQuestions: result.total_questions,
                    percentage: ((result.score / result.total_questions) * 100).toFixed(2),
                    passed: result.passed,
                    date: result.created_at
                };
            }
        });

        res.json({
            allResults: results,
            bestScores: Object.values(bestScores),
            totalTestsTaken: results.length
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get test results for a specific user (public view)
export const getUserTestResults = async (req, res) => {
    try {
        const { userId } = req.params;

        // Check if user exists
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const results = await SkillTest.findAll({
            where: { user_id: userId },
            attributes: ['technology', 'score', 'total_questions', 'passed', 'created_at'],
            order: [['created_at', 'DESC']]
        });

        // Get best scores for each technology
        const bestScores = {};
        results.forEach(result => {
            const tech = result.technology;
            if (!bestScores[tech] || result.score > bestScores[tech].score) {
                bestScores[tech] = {
                    technology: result.technology,
                    score: result.score,
                    totalQuestions: result.total_questions,
                    percentage: ((result.score / result.total_questions) * 100).toFixed(2),
                    passed: result.passed
                };
            }
        });

        res.json({
            userId,
            username: user.username,
            bestScores: Object.values(bestScores),
            totalTestsTaken: results.length
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
