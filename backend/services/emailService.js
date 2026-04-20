import nodemailer from 'nodemailer';

// Create reusable transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

/**
 * Send OTP email to user
 * @param {string} email - Recipient email
 * @param {string} otp - OTP code
 * @param {string} purpose - Purpose of OTP (register, login, forgot_password)
 * @returns {Promise<void>}
 */
export const sendOTPEmail = async (email, otp, purpose) => {
    const subjects = {
        register: 'DevConnect - Registration OTP',
        login: 'DevConnect - Login OTP',
        forgot_password: 'DevConnect - Password Reset OTP'
    };

    const messages = {
        register: `Welcome to DevConnect! Your registration OTP is: ${otp}. This code will expire in 5 minutes.`,
        login: `Your DevConnect login OTP is: ${otp}. This code will expire in 5 minutes.`,
        forgot_password: `Your DevConnect password reset OTP is: ${otp}. This code will expire in 5 minutes.`
    };

    const mailOptions = {
        from: `DevConnect <${process.env.EMAIL_USER}>`,
        to: email,
        subject: subjects[purpose] || 'DevConnect - OTP Verification',
        text: messages[purpose] || `Your OTP is: ${otp}`,
        html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">DevConnect</h2>
        <p>Your OTP code is:</p>
        <h1 style="background-color: #f4f4f4; padding: 15px; text-align: center; letter-spacing: 5px; font-size: 32px;">${otp}</h1>
        <p style="color: #666;">This code will expire in 5 minutes.</p>
        <p style="color: #999; font-size: 12px;">If you didn't request this code, please ignore this email.</p>
      </div>
    `
    };

    await transporter.sendMail(mailOptions);
};

/**
 * Send welcome email after successful registration
 * @param {string} email - Recipient email
 * @param {string} username - User's username
 * @returns {Promise<void>}
 */
export const sendWelcomeEmail = async (email, username) => {
    const mailOptions = {
        from: `DevConnect <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Welcome to DevConnect!',
        html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to DevConnect, ${username}!</h2>
        <p>Your account has been successfully verified.</p>
        <p>You can now log in and start connecting with clients or developers.</p>
        <p style="margin-top: 30px;">Best regards,<br>The DevConnect Team</p>
      </div>
    `
    };

    await transporter.sendMail(mailOptions);
};

/**
 * Send password reset confirmation email
 * @param {string} email - Recipient email
 * @returns {Promise<void>}
 */
export const sendPasswordResetConfirmation = async (email) => {
    const mailOptions = {
        from: `DevConnect <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'DevConnect - Password Reset Successful',
        html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Successful</h2>
        <p>Your DevConnect password has been successfully reset.</p>
        <p>If you didn't make this change, please contact support immediately.</p>
        <p style="margin-top: 30px;">Best regards,<br>The DevConnect Team</p>
      </div>
    `
    };

    await transporter.sendMail(mailOptions);
};
