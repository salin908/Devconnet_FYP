import { User } from '../models/UserModel.js';
import { Otp } from '../models/OtpModel.js';
import jwt from 'jsonwebtoken';
import { verifyOTP, isOTPExpired } from '../utils/otpUtils.js';
import { sendWelcomeEmail, sendPasswordResetConfirmation } from '../services/emailService.js';
import { validatePassword } from '../utils/validationUtils.js';
import { JWT_EXPIRY, MAX_OTP_ATTEMPTS, BCRYPT_ROUNDS } from '../config/constants.js';
import bcrypt from 'bcrypt';

// VERIFY REGISTRATION OTP 
export const verifyRegisterOtp = async (req, res) => {
  const { user_id, otp } = req.body;

  try {
    if (!user_id || !otp) {
      return res.status(400).json({ message: 'User ID and OTP are required' });
    }

    const otpRecord = await Otp.findOne({
      where: { user_id, purpose: 'register' }
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Check if OTP has expired
    if (isOTPExpired(otpRecord.expires_at)) {
      await otpRecord.destroy();
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
    }

    // Check max attempts
    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await otpRecord.destroy();
      return res.status(400).json({ message: 'Maximum OTP attempts exceeded. Please request a new OTP.' });
    }

    // Verify OTP
    const isValid = await verifyOTP(otp, otpRecord.otp);

    if (!isValid) {
      // Increment attempts
      await otpRecord.increment('attempts');
      return res.status(400).json({
        message: 'Invalid OTP',
        attempts_remaining: MAX_OTP_ATTEMPTS - (otpRecord.attempts + 1)
      });
    }

    // Activate user account
    const user = await User.findByPk(user_id);
    await user.update({ is_active: true });

    // Delete OTP record
    await otpRecord.destroy();

    // Send welcome email
    await sendWelcomeEmail(user.email, user.username);

    res.json({ message: 'Email verified successfully. Account activated.' });
  } catch (err) {
    console.error('Verify register OTP error:', err);
    res.status(500).json({ message: 'Verification failed', error: err.message });
  }
};

// ----------------- VERIFY LOGIN OTP -----------------
export const verifyLoginOtp = async (req, res) => {
  const { user_id, otp } = req.body;

  try {
    if (!user_id || !otp) {
      return res.status(400).json({ message: 'User ID and OTP are required' });
    }

    const otpRecord = await Otp.findOne({
      where: { user_id, purpose: 'login' }
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Check if OTP has expired
    if (isOTPExpired(otpRecord.expires_at)) {
      await otpRecord.destroy();
      return res.status(400).json({ message: 'OTP expired. Please login again.' });
    }

    // Check max attempts
    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await otpRecord.destroy();
      return res.status(400).json({ message: 'Maximum OTP attempts exceeded. Please login again.' });
    }

    // Verify OTP
    const isValid = await verifyOTP(otp, otpRecord.otp);

    if (!isValid) {
      // Increment attempts
      await otpRecord.increment('attempts');
      return res.status(400).json({
        message: 'Invalid OTP',
        attempts_remaining: MAX_OTP_ATTEMPTS - (otpRecord.attempts + 1)
      });
    }

    // Get user details
    const user = await User.findByPk(user_id);

    if (!user.is_active) {
      await otpRecord.destroy();
      return res.status(403).json({ message: 'Login denied: Your account has been suspended by the administrator.' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    // Delete OTP record
    await otpRecord.destroy();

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
    console.error('Verify login OTP error:', err);
    res.status(500).json({ message: 'Verification failed', error: err.message });
  }
};

// ----------------- VERIFY FORGOT PASSWORD OTP -----------------
export const verifyForgotPasswordOtp = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  try {
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Email, OTP, and new password are required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }
    const user_id = user.id;

    // Validate new password
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        message: 'Weak password',
        errors: passwordValidation.errors
      });
    }

    const otpRecord = await Otp.findOne({
      where: { user_id, purpose: 'forgot_password' }
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Check if OTP has expired
    if (isOTPExpired(otpRecord.expires_at)) {
      await otpRecord.destroy();
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
    }

    // Check max attempts
    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await otpRecord.destroy();
      return res.status(400).json({ message: 'Maximum OTP attempts exceeded. Please request a new OTP.' });
    }

    // Verify OTP
    const isValid = await verifyOTP(otp, otpRecord.otp);

    if (!isValid) {
      // Increment attempts
      await otpRecord.increment('attempts');
      return res.status(400).json({
        message: 'Invalid OTP',
        attempts_remaining: MAX_OTP_ATTEMPTS - (otpRecord.attempts + 1)
      });
    }

    // Update user password
    const hashed = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await user.update({ password: hashed });

    // Delete OTP record
    await otpRecord.destroy();

    // Send confirmation email
    await sendPasswordResetConfirmation(user.email);

    res.json({ message: 'Password reset successful. You can now login with your new password.' });
  } catch (err) {
    console.error('Verify forgot password OTP error:', err);
    res.status(500).json({ message: 'Password reset failed', error: err.message });
  }
};
