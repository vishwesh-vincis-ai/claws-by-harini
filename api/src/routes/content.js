const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

// GET a content section value
router.get('/:section_key', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT value_published FROM content_blocks WHERE section_key = $1',
            [req.params.section_key]
        );
        res.json(result.rows[0]?.value_published || '');
    } catch (err) {
        console.error('DB Error (content GET):', err.message);
        res.json('');
    }
});

// POST — save draft and publish immediately (single-step for simplicity)
router.post('/save-draft', authMiddleware, async (req, res) => {
    const { section_key, content_type, value_draft } = req.body;
    try {
        await db.query(
            `INSERT INTO content_blocks (section_key, content_type, value_draft, value_published)
             VALUES ($1, $2, $3, $3)
             ON CONFLICT (section_key) DO UPDATE 
             SET value_draft=$3, value_published=$3, updated_at=NOW()`,
            [section_key, content_type || 'text', value_draft]
        );
        res.json({ success: true });
    } catch (err) {
        console.error('DB Error (content save-draft):', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST — upload an image for a section
router.post('/upload-image', authMiddleware, upload.single('image'), async (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });
    const { section_key } = req.body;
    const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';
    const imageUrl = `${BASE_URL}/uploads/${req.file.filename}`;

    try {
        await db.query(
            `INSERT INTO content_blocks (section_key, content_type, value_draft, value_published)
             VALUES ($1, 'image', $2, $2)
             ON CONFLICT (section_key) DO UPDATE 
             SET value_draft=$2, value_published=$2, updated_at=NOW()`,
            [section_key, imageUrl]
        );
        res.json({ success: true, url: imageUrl });
    } catch (err) {
        console.error('DB Error (content upload-image):', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST — publish draft (kept for compatibility)
router.post('/publish', authMiddleware, async (req, res) => {
    const { section_key } = req.body;
    try {
        await db.query(
            'UPDATE content_blocks SET value_published=value_draft, updated_at=NOW() WHERE section_key=$1',
            [section_key]
        );
        res.json({ success: true });
    } catch (err) {
        console.error('DB Error (content publish):', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
