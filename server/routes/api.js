const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Item = require('../models/Item');
const { extractImageFeatures } = require('../utils/imageProcessor');
const { extractTextFeatures } = require('../utils/textProcessor');
const { findMatches } = require('../utils/matchEngine');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

/**
 * POST /api/report
 * Create a new lost or found report
 */
router.post('/report', upload.single('image'), async (req, res) => {
    try {
        const { type, title, category, description, zone, color } = req.body;

        if (!type || !title) {
            return res.status(400).json({ error: 'Type and title are required' });
        }

        let imageFeatures = null;
        let imageUrl = null;

        // Process image if uploaded
        if (req.file) {
            imageUrl = `/uploads/${req.file.filename}`;
            const imageBuffer = fs.readFileSync(req.file.path);
            imageFeatures = await extractImageFeatures(imageBuffer);

            console.log('Extracted image features:', imageFeatures);
        }

        // Extract text features
        const textFeatures = extractTextFeatures(title, description, category, color);
        console.log('Extracted text features:', textFeatures);

        // Create item
        const item = new Item({
            type,
            title,
            category,
            description,
            zone,
            color,
            imageUrl,
            imageFeatures,
            textFeatures
        });

        await item.save();

        res.json({
            success: true,
            item: {
                id: item._id,
                type: item.type,
                title: item.title,
                imageUrl: item.imageUrl
            }
        });

    } catch (error) {
        console.error('Report error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/match
 * Find matches for a lost item
 */
router.post('/match', async (req, res) => {
    try {
        const { lostId } = req.body;

        if (!lostId) {
            return res.status(400).json({ error: 'lostId is required' });
        }

        // Load the lost item
        const lostItem = await Item.findById(lostId);
        if (!lostItem) {
            return res.status(404).json({ error: 'Lost item not found' });
        }

        if (lostItem.type !== 'lost') {
            return res.status(400).json({ error: 'Item must be of type "lost"' });
        }

        console.log('\n========================================');
        console.log('MATCHING FOR:', lostItem.title);
        console.log('========================================');

        // Load ALL found items (no pre-filtering)
        const foundItems = await Item.find({ type: 'found', status: 'open' });

        console.log(`Found ${foundItems.length} candidates to score`);

        // Calculate matches
        const matches = await findMatches(lostItem, foundItems);

        console.log('\n========================================');
        console.log(`RETURNING ${matches.length} MATCHES`);
        console.log('========================================\n');

        res.json({
            success: true,
            matches: matches.map(m => ({
                id: m.item._id,
                title: m.item.title,
                category: m.item.category,
                zone: m.item.zone,
                imageUrl: m.item.imageUrl,
                imageScore: m.imageScore,
                textScore: m.textScore,
                locationScore: m.locationScore,
                timeScore: m.timeScore,
                finalScore: m.finalScore
            }))
        });

    } catch (error) {
        console.error('Match error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/items
 * Get all items (for testing)
 */
router.get('/items', async (req, res) => {
    try {
        const { type } = req.query;
        const filter = type ? { type } : {};
        const items = await Item.find(filter).sort({ createdAt: -1 });
        res.json({ success: true, items });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
