import mysql from 'mysql2/promise';
import 'dotenv/config';

async function setupDatabase() {
    try {
        // Connect without specifying database
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || '127.0.0.1',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            port: process.env.DB_PORT || 3306
        });

        console.log('Connected to MySQL server');

        // Create database if it doesn't exist
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'fyp_project'}`);
        console.log(`Database '${process.env.DB_NAME || 'fyp_project'}' created or already exists`);

        await connection.end();
        console.log('Database setup complete!');
    } catch (error) {
        console.error('Database setup error:', error);
        process.exit(1);
    }
}

setupDatabase();
