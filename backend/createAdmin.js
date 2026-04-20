import bcrypt from 'bcrypt';
import { connectToDatabase, sequelize } from './lib/db.js';
import { User } from './models/UserModel.js';
import { BCRYPT_ROUNDS } from './config/constants.js';
import 'dotenv/config';

const createAdmin = async () => {
    try {
        console.log('Connecting to database...');
        await connectToDatabase();

        // Ensure models are synced if needed
        await sequelize.sync({ alter: true });
        console.log('Database synced.');

        const adminEmail = 'admin@devconnect.com';
        const adminPassword = 'AdminPassword123!';

        // Check if admin already exists
        const existingAdmin = await User.findOne({ where: { email: adminEmail } });
        if (existingAdmin) {
            console.log('Admin user already exists with email:', adminEmail);
            process.exit(0);
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(adminPassword, BCRYPT_ROUNDS);

        // Create admin user
        const admin = await User.create({
            username: 'admin_user',
            email: adminEmail,
            password: hashedPassword,
            role: 'admin',
            is_active: true, // Auto-activate admin
            kyc_status: 'verified' // Admins don't need KYC
        });

        console.log('Successfully created admin user!');
        console.log('Email:', adminEmail);
        console.log('Password:', adminPassword);

    } catch (error) {
        console.error('Error creating admin user:', error);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
};

createAdmin();
