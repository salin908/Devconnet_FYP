import { PASSWORD_MIN_LENGTH, PASSWORD_REGEX } from '../config/constants.js';

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} { isValid: boolean, errors: string[] }
 */
export const validatePassword = (password) => {
    const errors = [];

    if (!password || password.length < 6) {
        errors.push(`Password must be at least 6 characters long`);
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
export const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate username
 * @param {string} username - Username to validate
 * @returns {Object} { isValid: boolean, errors: string[] }
 */
export const validateUsername = (username) => {
    const errors = [];

    if (!username || username.length < 3) {
        errors.push('Username must be at least 3 characters long');
    }

    if (username && username.length > 30) {
        errors.push('Username must not exceed 30 characters');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Validate role
 * @param {string} role - Role to validate
 * @returns {boolean} True if valid
 */
export const validateRole = (role) => {
    return ['client', 'developer', 'admin'].includes(role);
};
