const bcrypt = require('bcryptjs');
const db = require('../src/config/db');
require('dotenv').config();

const seedAdminUser = async (username, password) => {
    try {
        const passwordHash = await bcrypt.hash(password, 10);
        await db.query(
            'INSERT INTO users (username, password_hash) VALUES ($1, $2) ON CONFLICT (username) DO NOTHING',
            [username, passwordHash]
        );
        console.log(`Admin user ${username} seeded successfully.`);
        process.exit(0);
    } catch (err) {
        console.error('Error seeding admin user:', err);
        process.exit(1);
    }
};

const adminUser = process.env.ADMIN_USER || 'harini';
const adminPassword = process.env.ADMIN_PASSWORD || 'password123';

seedAdminUser(adminUser, adminPassword);
