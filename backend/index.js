import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { connectToDatabase, sequelize } from './lib/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Import all models to ensure relationships are established
import { User } from './models/UserModel.js';
import { Otp } from './models/OtpModel.js';
import { ClientProfile } from './models/ClientProfileModel.js';
import { DeveloperProfile } from './models/DeveloperProfileModel.js';
import { KYC } from './models/KYCModel.js';
import { Job } from './models/JobModel.js';
import { Payment } from './models/PaymentModel.js';
import { Rating } from './models/RatingModel.js';
import { SkillTest } from './models/SkillTestModel.js';
import { Message } from './models/MessageModel.js';

// Setup model associations (if needed in the future)

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public')); // Serve the KYC buffers natively

// Routes
import authRouter from './routes/authRouter.js';
import profileRouter from './routes/profileRouter.js';
import kycRouter from './routes/kycRouter.js';
import jobRouter from './routes/jobRouter.js';
import developerRouter from './routes/developerRouter.js';
import ratingRouter from './routes/ratingRouter.js';
import adminRouter from './routes/adminRouter.js';
import paymentRouter from './routes/paymentRouter.js';
import skillTestRouter from './routes/skillTestRouter.js';
import messageRouter from './routes/messageRouter.js';

app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);
app.use('/api/kyc', kycRouter);
app.use('/api/jobs', jobRouter);
app.use('/api/developers', developerRouter);
app.use('/api/ratings', ratingRouter);
app.use('/api/admin', adminRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/skill-tests', skillTestRouter);
app.use('/api/messages', messageRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectToDatabase();

    // Sync database (use migrations in production)
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: false }); // Disabled alter due to MySQL duplicate index error
      console.log("Tables synced");
    }

    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('Server startup error:', err);
    process.exit(1);
  }
};

startServer();
