import express from 'express';
import { register, login, resendOtp, forgotPassword } from '../controllers/authController.js';
import { verifyRegisterOtp, verifyLoginOtp, verifyForgotPasswordOtp } from '../controllers/otpController.js';
import { authLimiter, otpLimiter, loginLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Apply rate limiters
router.post('/register', authLimiter, register);
router.post('/verify-register-otp', otpLimiter, verifyRegisterOtp);
router.post('/login', loginLimiter, login);
router.post('/verify-login-otp', otpLimiter, verifyLoginOtp);
router.post('/resend-otp', otpLimiter, resendOtp);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/verify-forgot-password-otp', otpLimiter, verifyForgotPasswordOtp);

export default router;
