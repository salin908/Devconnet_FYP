import rateLimit from 'express-rate-limit';
import {
    RATE_LIMIT_WINDOW_MS,
    RATE_LIMIT_MAX_REQUESTS,
    OTP_RATE_LIMIT_WINDOW_MS,
    OTP_RATE_LIMIT_MAX_REQUESTS
} from '../config/constants.js';

// Rate limiters disabled for testing/development
export const authLimiter = (req, res, next) => next();

export const otpLimiter = (req, res, next) => next();

export const loginLimiter = (req, res, next) => next();
