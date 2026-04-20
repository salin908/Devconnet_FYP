// Configuration constants for the application
export const BCRYPT_ROUNDS = 10;
export const OTP_EXPIRY_MINUTES = 5;
export const OTP_LENGTH = 6;
export const JWT_EXPIRY = '1d';
export const REFRESH_TOKEN_EXPIRY = '7d';
export const MAX_OTP_ATTEMPTS = 3;
export const MAX_LOGIN_ATTEMPTS = 5;

// Password validation rules
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

// Rate limiting
export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const RATE_LIMIT_MAX_REQUESTS = 5;

// OTP rate limiting
export const OTP_RATE_LIMIT_WINDOW_MS = 1 * 60 * 1000; // 1 minute
export const OTP_RATE_LIMIT_MAX_REQUESTS = 3;
