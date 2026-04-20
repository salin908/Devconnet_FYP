import { User } from '../models/UserModel.js';
import { Otp } from '../models/OtpModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { sequelize } from '../lib/db.js';
import { generateOTP, hashOTP, getOTPExpiry } from '../utils/otpUtils.js';
import { sendOTPEmail, sendWelcomeEmail, sendPasswordResetConfirmation } from '../services/emailService.js';
import { validatePassword, validateEmail, validateUsername, validateRole } from '../utils/validationUtils.js';
import { BCRYPT_ROUNDS, JWT_EXPIRY, MAX_OTP_ATTEMPTS } from '../config/constants.js';

// ----------------- REGISTER -----------------
export const register = async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    // Input validation
    if (!username || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const usernameValidation = validateUsername(username);
    if (!usernameValidation.isValid) {
      return res.status(400).json({
        message: 'Invalid username',
        errors: usernameValidation.errors
      });
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        message: 'Weak password',
        errors: passwordValidation.errors
      });
    }

    if (!validateRole(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be client or developer' });
    }

    // Check if email already exists
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Use transaction to ensure atomicity
    const result = await sequelize.transaction(async (t) => {
      // Hash password
      const hashed = await bcrypt.hash(password, BCRYPT_ROUNDS);

      // Create user
      const user = await User.create({
        username,
        email,
        password: hashed,
        role,
        is_active: false, // Must be false initially until OTP is verified
        kyc_status: 'unverified' // Users must upload their KYC to get verified
      }, { transaction: t });

      // Generate OTP
      const otpCode = generateOTP();
      const hashedOtp = await hashOTP(otpCode);

      await Otp.create({
        user_id: user.id,
        otp: hashedOtp,
        purpose: 'register',
        expires_at: getOTPExpiry()
      }, { transaction: t });

      // Send OTP email
      await sendOTPEmail(email, otpCode, 'register');

      return { user_id: user.id, email: user.email };
    });

    res.status(201).json({
      message: 'Registration successful. OTP sent to email.',
      user_id: result.user_id
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

// ----------------- RESEND OTP -----------------
export const resendOtp = async (req, res) => {
  const { email, purpose } = req.body;

  try {
    if (!email || !purpose) {
      return res.status(400).json({ message: 'Email and purpose are required' });
    }

    if (!['register', 'login', 'forgot_password'].includes(purpose)) {
      return res.status(400).json({ message: 'Invalid purpose' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (purpose === 'register' && user.is_active) {
      return res.status(400).json({ message: 'Account already verified' });
    }

    // Delete old OTPs for this purpose
    await Otp.destroy({ where: { user_id: user.id, purpose } });

    // Generate new OTP
    const otpCode = generateOTP();
    const hashedOtp = await hashOTP(otpCode);

    await Otp.create({
      user_id: user.id,
      otp: hashedOtp,
      purpose,
      expires_at: getOTPExpiry()
    });

    // Send OTP email
    await sendOTPEmail(email, otpCode, purpose);

    res.json({ message: 'OTP resent successfully' });
  } catch (err) {
    console.error('Resend OTP error:', err);
    res.status(500).json({ message: 'Failed to resend OTP', error: err.message });
  }
};

// ----------------- LOGIN -----------------
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    if (!user.is_active) {
      return res.status(403).json({ message: 'Login denied: Account is not active or has been suspended.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        kyc_status: user.kyc_status
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

// ----------------- FORGOT PASSWORD -----------------
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({ message: 'If the email exists, an OTP has been sent' });
    }

    // Delete previous OTPs for forgot password
    await Otp.destroy({ where: { user_id: user.id, purpose: 'forgot_password' } });

    // Generate new OTP
    const otpCode = generateOTP();
    const hashedOtp = await hashOTP(otpCode);

    await Otp.create({
      user_id: user.id,
      otp: hashedOtp,
      purpose: 'forgot_password',
      expires_at: getOTPExpiry()
    });

    await sendOTPEmail(email, otpCode, 'forgot_password');

    res.json({ message: 'If the email exists, an OTP has been sent', user_id: user.id });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Failed to process request', error: err.message });
  }
};
