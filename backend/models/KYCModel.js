import { DataTypes } from 'sequelize';
import { sequelize } from '../lib/db.js';
import { User } from './UserModel.js';

// KYC Model - For citizenship card verification
export const KYC = sequelize.define('KYC', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    // Personal Details (Now Optional/Deprecated, handled securely via Profile models & DB hooks)
    full_name: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    document_type: {
        type: DataTypes.STRING(50),
        allowNull: true,
        defaultValue: 'Citizenship'
    },
    citizenship_number: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    phone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    // Document Paths
    citizenship_front_path: {
        type: DataTypes.STRING(500),
        allowNull: false
    },
    citizenship_back_path: {
        type: DataTypes.STRING(500),
        allowNull: false
    },
    passport_photo_path: {
        type: DataTypes.STRING(500),
        allowNull: false,
        defaultValue: 'mock_path_passport.jpg'
    },
    // Status
    status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'pending'
    },
    admin_notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    reviewed_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    reviewed_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id'
        }
    }
}, {
    tableName: 'kyc_verifications',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Define relationships
KYC.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
KYC.belongsTo(User, { foreignKey: 'reviewed_by', as: 'reviewer' });
User.hasOne(KYC, { foreignKey: 'user_id', as: 'kyc' });
