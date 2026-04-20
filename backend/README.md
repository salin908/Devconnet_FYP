# DevConnect Backend API

A secure authentication system for the DevConnect platform - connecting clients with developers.

## 🚀 Features

- ✅ **Secure Authentication** with JWT tokens
- ✅ **Two-Factor Authentication** via email OTP
- ✅ **Password Strength Validation**
- ✅ **Rate Limiting** to prevent brute force attacks
- ✅ **OTP Hashing** for secure storage
- ✅ **Role-Based Access Control** (Client/Developer)
- ✅ **KYC Status Tracking**
- ✅ **Email Notifications** with professional templates
- ✅ **Comprehensive Input Validation**
- ✅ **Transaction-Safe Operations**

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (via XAMPP or standalone)
- Gmail account for email service

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and update with your credentials:
   - Generate a strong JWT secret (min 32 characters)
   - Add your Gmail credentials (use App Password, not regular password)
   - Configure database connection

4. **Start MySQL**
   - Start XAMPP and ensure MySQL is running
   - Create database: `CREATE DATABASE fyp_project;`

5. **Run the server**
   ```bash
   npm start
   ```

   Server will start on `http://localhost:5000`

## 📚 API Documentation

See [API Documentation](../brain/api_documentation.md) for detailed endpoint information.

### Quick Start Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/verify-register-otp` - Verify registration OTP
- `POST /api/auth/login` - Login (sends OTP)
- `POST /api/auth/verify-login-otp` - Verify login OTP and get token
- `POST /api/auth/forgot-password` - Request password reset OTP
- `POST /api/auth/verify-forgot-password-otp` - Reset password

## 🔒 Security Features

| Feature | Implementation |
|---------|---------------|
| Password Hashing | bcrypt (10 rounds) |
| OTP Security | Hashed before storage, 5-min expiry, max 3 attempts |
| Rate Limiting | 5 req/15min (auth), 3 req/1min (OTP) |
| JWT Tokens | 1-day expiry, signed with secret |
| Input Validation | Comprehensive validation on all inputs |
| CORS | Configured for specific origins |
| SQL Injection | Prevented via Sequelize ORM |

## 📁 Project Structure

```
backend/
├── config/
│   └── constants.js          # Application constants
├── controllers/
│   ├── authController.js     # Authentication logic
│   └── otpController.js      # OTP verification logic
├── middleware/
│   ├── authMiddleware.js     # JWT & role verification
│   ├── rateLimiter.js        # Rate limiting
│   └── errorHandler.js       # Error handling
├── models/
│   ├── UserModel.js          # User schema
│   ├── OtpModel.js           # OTP schema
│   ├── ClientProfileModel.js # Client profile
│   ├── DeveloperProfileModel.js # Developer profile
│   ├── JobModel.js           # Job postings
│   ├── PaymentModel.js       # Payments
│   ├── MessageModel.js       # Messages
│   └── RatingModel.js        # Ratings & reviews
├── routes/
│   └── authRouter.js         # Auth routes
├── services/
│   └── emailService.js       # Email sending
├── utils/
│   ├── otpUtils.js           # OTP utilities
│   └── validationUtils.js    # Validation helpers
├── lib/
│   └── db.js                 # Database connection
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
├── index.js                  # Server entry point
└── package.json              # Dependencies
```

## 🗄️ Database Models

- **User** - Core user authentication
- **ClientProfile** - Client-specific data
- **DeveloperProfile** - Developer-specific data (with skills, test scores)
- **OTP** - OTP verification records
- **Job** - Job postings and assignments
- **Payment** - Payment transactions
- **Message** - User messaging
- **Rating** - Reviews and ratings

## 🧪 Testing

Test the API using Postman or any API client:

1. Register a new user
2. Verify the OTP sent to email
3. Login with credentials
4. Verify login OTP
5. Use the JWT token for protected routes

## ⚠️ Important Security Notes

1. **Never commit `.env` file** - Contains sensitive credentials
2. **Use App Password for Gmail** - Not your regular password
3. **Generate strong JWT secret** - Minimum 32 characters
4. **Change default credentials** - Update all default values in `.env`
5. **Use HTTPS in production** - Never use HTTP for production

## 🔄 Authentication Flow

### Registration Flow
```
1. User submits registration form
2. System validates input
3. System creates user (inactive) + profile
4. System generates & hashes OTP
5. System sends OTP via email
6. User verifies OTP
7. Account activated
```

### Login Flow
```
1. User submits email/password
2. System validates credentials
3. System generates & sends login OTP
4. User verifies OTP
5. System returns JWT token
6. User includes token in subsequent requests
```

## 📝 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DB_HOST` | Database host | `127.0.0.1` |
| `DB_USER` | Database user | `root` |
| `DB_PASSWORD` | Database password | `` |
| `DB_NAME` | Database name | `fyp_project` |
| `DB_PORT` | Database port | `3306` |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `JWT_SECRET` | JWT signing key | `your_secret_key` |
| `EMAIL_USER` | Gmail address | `your@gmail.com` |
| `EMAIL_PASS` | Gmail app password | `xxxx xxxx xxxx xxxx` |
| `FRONTEND_URL` | Frontend URL | `http://localhost:3000` |

## 🚧 Upcoming Features

- [ ] Profile management endpoints
- [ ] KYC submission and approval system
- [ ] Developer skill test implementation
- [ ] Job posting and management
- [ ] Real-time messaging
- [ ] Payment processing
- [ ] Rating and review system
- [ ] Advanced search and filtering

## 📞 Support

For issues or questions, please contact the development team.

## 📄 License

This project is part of a Final Year Project (FYP).
