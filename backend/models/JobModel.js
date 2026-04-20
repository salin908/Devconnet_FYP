import { DataTypes } from 'sequelize';
import { sequelize } from '../lib/db.js';
import { User } from './UserModel.js';

// Job Model - For job postings and tracking
export const Job = sequelize.define('Job', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    client_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    developer_id: {
        type: DataTypes.INTEGER,
        allowNull: true, // Null until a developer accepts
        references: {
            model: 'users',
            key: 'id'
        }
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    budget: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0.00
    },
    deadline: {
        type: DataTypes.DATE,
        allowNull: true
    },
    // Job Status
    status: {
        type: DataTypes.ENUM('open', 'pending_acceptance', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'open'
    },
    // Payment Status
    payment_status: {
        type: DataTypes.ENUM('unpaid', 'paid_escrow', 'released'),
        allowNull: false,
        defaultValue: 'unpaid'
    },
    // Completion Tracking
    completed_by_developer: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    confirmed_by_client: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    completed_at: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    tableName: 'jobs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Define relationships
Job.belongsTo(User, { foreignKey: 'client_id', as: 'client' });
Job.belongsTo(User, { foreignKey: 'developer_id', as: 'developer' });
User.hasMany(Job, { foreignKey: 'client_id', as: 'clientJobs' });
User.hasMany(Job, { foreignKey: 'developer_id', as: 'developerJobs' });
