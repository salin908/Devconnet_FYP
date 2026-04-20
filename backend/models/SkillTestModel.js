import { DataTypes } from 'sequelize';
import { sequelize } from '../lib/db.js';
import { User } from './UserModel.js';

// Skill Test Model - For developer skill test records
export const SkillTest = sequelize.define('SkillTest', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    technology: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: 'Technology tested: React, Python, Node.js, MERN, JavaScript, etc.'
    },
    score: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    total_questions: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    passed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    answers: {
        type: DataTypes.JSON, // Store user answers as JSON
        allowNull: true
    }
}, {
    tableName: 'skill_tests',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Define relationship
SkillTest.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(SkillTest, { foreignKey: 'user_id', as: 'skillTests' });
