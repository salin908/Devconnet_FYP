import { DataTypes } from 'sequelize';
import { sequelize } from '../lib/db.js';
import { User } from './UserModel.js';

// Developer Profile Model
export const DeveloperProfile = sequelize.define('DeveloperProfile', {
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
    skills: {
        type: DataTypes.JSON, // Store skills as JSON array
        allowNull: true,
        defaultValue: []
    },
    bio: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    hourly_rate: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    phone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    whatsapp_number: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    work_preference: {
        type: DataTypes.ENUM('remote', 'local', 'both'),
        allowNull: false,
        defaultValue: 'remote'
    },
    availability_status: {
        type: DataTypes.ENUM('available', 'unavailable'),
        allowNull: false,
        defaultValue: 'available'
    },
    service_radius: {
        type: DataTypes.INTEGER, // Radius in kilometers
        allowNull: true,
        defaultValue: 50
    },
    experience_years: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 0
    },
    latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true
    },
    longitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true
    },
    skill_test_score: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null
    },
    skill_test_passed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    is_verified: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    }
}, {
    tableName: 'developer_profiles',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Define relationship
DeveloperProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasOne(DeveloperProfile, { foreignKey: 'user_id', as: 'developerProfile' });
