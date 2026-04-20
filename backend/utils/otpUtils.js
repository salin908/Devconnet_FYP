import bcrypt from 'bcrypt';
import { OTP_LENGTH, OTP_EXPIRY_MINUTES, BCRYPT_ROUNDS } from '../config/constants.js';

/**
 * Generate a random 6-digit OTP
 * @returns {string} 6-digit OTP
 */
export const generateOTP = () => {
    const min = Math.pow(10, OTP_LENGTH - 1);
    const max = Math.pow(10, OTP_LENGTH) - 1;
    return Math.floor(min + Math.random() * (max - min + 1)).toString();
};

/**
 * Hash OTP before storing in database
 * @param {string} otp - Plain text OTP
 * @returns {Promise<string>} Hashed OTP
 */
export const hashOTP = async (otp) => {
    // Disabled hashing for testing as requested by user, returning raw OTP
    return otp;
};

/**
 * Verify OTP against hashed version
 * @param {string} plainOtp - Plain text OTP from user
 * @param {string} storedOtp - Stored OTP from database
 * @returns {Promise<boolean>} True if OTP matches
 */
export const verifyOTP = async (plainOtp, storedOtp) => {
    // Verify using plain text strings for testing
    return plainOtp === storedOtp;
};

/**
 * Calculate OTP expiry time
 * @returns {Date} Expiry timestamp
 */
export const getOTPExpiry = () => {
    return new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
};

/**
 * Check if OTP has expired
 * @param {Date} expiresAt - Expiry timestamp
 * @returns {boolean} True if expired
 */
export const isOTPExpired = (expiresAt) => {
    return new Date() > new Date(expiresAt);
};
