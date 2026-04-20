import { Rating } from '../models/RatingModel.js';
import { Job } from '../models/JobModel.js';
import { User } from '../models/UserModel.js';
import { sequelize } from '../lib/db.js';

// Submit a rating
export const submitRating = async (req, res) => {
    try {
        const { job_id, rated_user_id, rating, review } = req.body;

        if (!job_id || !rated_user_id || !rating) {
            return res.status(400).json({ message: 'Job ID, rated user ID, and rating are required' });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5' });
        }

        // Verify job exists and is completed
        const job = await Job.findByPk(job_id);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.status !== 'completed') {
            return res.status(400).json({ message: 'Can only rate completed jobs' });
        }

        // Verify user is part of the job
        if (job.client_id !== req.user.id && job.developer_id !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to rate this job' });
        }

        // Check if already rated
        const existingRating = await Rating.findOne({
            where: { job_id, rater_user_id: req.user.id }
        });

        if (existingRating) {
            return res.status(400).json({ message: 'You have already rated this job' });
        }

        const newRating = await Rating.create({
            job_id,
            rated_user_id,
            rater_user_id: req.user.id,
            rating,
            review: review || null
        });

        res.status(201).json({ message: 'Rating submitted successfully', rating: newRating });
    } catch (error) {
        console.error('Submit rating error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get ratings for a user
export const getUserRatings = async (req, res) => {
    try {
        const { userId } = req.params;

        const ratings = await Rating.findAll({
            where: { rated_user_id: userId },
            include: [
                { model: User, as: 'raterUser', attributes: ['id', 'username'] },
                { model: Job, as: 'job', attributes: ['id', 'title'] }
            ],
            order: [['created_at', 'DESC']]
        });

        // Calculate average rating
        const avgRating = await Rating.findOne({
            where: { rated_user_id: userId },
            attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'average']],
            raw: true
        });

        res.json({
            ratings,
            averageRating: avgRating?.average ? parseFloat(avgRating.average).toFixed(1) : 0,
            totalRatings: ratings.length
        });
    } catch (error) {
        console.error('Get user ratings error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
