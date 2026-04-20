import { DataTypes } from 'sequelize';
import { sequelize } from '../lib/db.js';
import { User } from './UserModel.js';
import { Job } from './JobModel.js';

// Payment Model - For eSewa escrow payments
export const Payment = sequelize.define('Payment', {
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
    payer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    payee_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    // eSewa Details
    esewa_transaction_id: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    esewa_ref_id: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    // Payment Status
    status: {
        type: DataTypes.ENUM('pending', 'held', 'released', 'failed'),
        allowNull: false,
        defaultValue: 'pending'
    },
    // Admin Release Tracking
    released_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    released_at: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    tableName: 'payments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Define relationships
Payment.belongsTo(Job, { foreignKey: 'job_id', as: 'job' });
Payment.belongsTo(User, { foreignKey: 'payer_id', as: 'payer' });
Payment.belongsTo(User, { foreignKey: 'payee_id', as: 'payee' });
Payment.belongsTo(User, { foreignKey: 'released_by', as: 'releaser' });
Job.hasOne(Payment, { foreignKey: 'job_id', as: 'payment' });
