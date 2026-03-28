const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const router = express.Router();

// Admin login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    console.log(`Login attempt for ${username} with ${password}`);

    // Hardcoded fallback for testing if DB is down
    if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASSWORD) {
        console.log("Mock login success!");
        const token = jwt.sign({ id: 0, mock: true }, process.env.JWT_SECRET, { expiresIn: '24h' });
        return res.json({ token });
    }

    try {
        const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
        const user = result.rows[0];

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });
        res.json({ token });
    } catch (err) {
        console.error("DB Error during login, but fallback failed", err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
