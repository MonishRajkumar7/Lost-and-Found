const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['lost', 'found'],
        required: true
    },
    title: {
        type: String,
        required: true
    },
    category: String,
    description: String,
    zone: String,
    color: String,
    imageUrl: String,

    // IMAGE FEATURES
    imageFeatures: {
        avgR: Number,
        avgG: Number,
        avgB: Number,
        brightness: Number,
        edgeHash: String
    },

    // TEXT FEATURES
    textFeatures: {
        keywords: [String]
    },

    status: {
        type: String,
        enum: ['open', 'resolved'],
        default: 'open'
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Item', itemSchema);
