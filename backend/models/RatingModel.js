import { DataTypes } from 'sequelize';
import { sequelize } from '../lib/db.js';
import { User } from './UserModel.js';
import { Job } from './JobModel.js';

// Rating Model - For user ratings and reviews
export const Rating = sequelize.define('Rating', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    job_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'jobs',
            key: 'id'
        }
    },
    rated_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    rater_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 5
        }
    },
    review: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'ratings',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Define relationships
Rating.belongsTo(Job, { foreignKey: 'job_id', as: 'job' });
Rating.belongsTo(User, { foreignKey: 'rated_user_id', as: 'ratedUser' });
Rating.belongsTo(User, { foreignKey: 'rater_user_id', as: 'raterUser' });
User.hasMany(Rating, { foreignKey: 'rated_user_id', as: 'receivedRatings' });
User.hasMany(Rating, { foreignKey: 'rater_user_id', as: 'givenRatings' });
