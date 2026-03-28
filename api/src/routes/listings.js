const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

// Fallback demo data (used ONLY if DB is not set up yet)
const DEMO_LISTINGS = [
  { id: 1, name: "Daisy Chiffon Claw", category: "Hair Claws", price: 499, colors: ["Pink", "Lavender", "White", "Mint"], images: [], description: "A delicate chiffon claw clip with a charming daisy motif." },
  { id: 2, name: "Classic Silk Bow", category: "Hair Claws", price: 399, colors: ["Lavender", "Pink", "Beige"], images: [], description: "Timeless silk bow clip that complements any outfit." },
  { id: 3, name: "Pearl Cascade Clip", category: "Hair Claws", price: 599, colors: ["White", "Gold"], images: [], description: "Exquisite pearl-embellished clip designed for special occasions." },
  { id: 5, name: "Pastel Dream Box", category: "Claw Boxes", price: 1299, colors: ["Multi"], images: [], description: "A curated collection of 4 mini pastel claws in a beautiful gift box." },
  { id: 6, name: "The Duo Pack", category: "Claw Boxes", price: 899, colors: ["Pink & Lavender"], images: [], description: "Two of our best sellers in one pack." },
  { id: 8, name: "Bridal Glow Hamper", category: "Gift Hampers", price: 2999, colors: ["Rose Gold"], images: [], description: "The ultimate glam kit for brides or special celebrations." }
];

// GET all published listings
router.get('/', async (req, res) => {
    try {
        const result = await db.query(
            `SELECT id, name, category, price, images, colors, description 
             FROM listings WHERE status = 'published' AND active = true 
             ORDER BY created_at DESC`
        );
        if (result.rows.length === 0) return res.json(DEMO_LISTINGS);
        // Parse JSON fields from Postgres
        const rows = result.rows.map(r => ({
            ...r,
            images: Array.isArray(r.images) ? r.images : (typeof r.images === 'string' ? JSON.parse(r.images) : []),
            colors: Array.isArray(r.colors) ? r.colors : (typeof r.colors === 'string' ? JSON.parse(r.colors) : [])
        }));
        res.json(rows);
    } catch (err) {
        console.error('DB Error (listings GET):', err.message);
        res.json(DEMO_LISTINGS);
    }
});

// POST — create or update a listing (with image uploads)
router.post('/', authMiddleware, upload.any(), async (req, res) => {
    const { id, name, category, price, description, colors_json, main_existing_images } = req.body;

    let colors = [];
    try { colors = JSON.parse(colors_json || '[]'); } catch (e) {}

    let mainExisting = [];
    try { mainExisting = JSON.parse(main_existing_images || '[]'); } catch (e) {}

    const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';
    const mainNew = (req.files || [])
        .filter(f => f.fieldname === 'main_files')
        .map(f => `${BASE_URL}/uploads/${f.filename}`);

    const finalImages = [...mainExisting, ...mainNew];

    const finalColors = colors.map((c, idx) => {
        const colorNew = (req.files || [])
            .filter(f => f.fieldname === `color_files_${idx}`)
            .map(f => `${BASE_URL}/uploads/${f.filename}`);
        return { name: c.name, images: [...(c.images || []), ...colorNew] };
    });

    const prodId = id || Date.now();
    const placeholderImg = 'https://via.placeholder.com/400x400?text=Claws+By+Harini';

    try {
        const result = await db.query(
            `INSERT INTO listings (id, name, category, price, description, images, colors, status, active)
             VALUES ($1,$2,$3,$4,$5,$6,$7,'published',true)
             ON CONFLICT (id) DO UPDATE 
             SET name=$2, category=$3, price=$4, description=$5, images=$6, colors=$7, status='published'
             RETURNING *`,
            [prodId, name, category, price, description,
             JSON.stringify(finalImages.length > 0 ? finalImages : [placeholderImg]),
             JSON.stringify(finalColors)]
        );
        res.json({ success: true, product: result.rows[0] });
    } catch (err) {
        console.error('DB Error (listings POST):', err.message);
        res.status(500).json({ success: false, error: 'Database error — check your Supabase connection.' });
    }
});

module.exports = router;
