const { calculateImageSimilarity } = require('./imageProcessor');
const { calculateTextSimilarity } = require('./textProcessor');

/**
 * Zone proximity mapping
 */
const ZONE_NEIGHBORS = {
    'Library': ['Canteen', 'Labs'],
    'Canteen': ['Library', 'Hostel'],
    'Labs': ['Library', 'Sports'],
    'Hostel': ['Canteen', 'Parking'],
    'Sports': ['Labs', 'Parking'],
    'Parking': ['Hostel', 'Sports']
};

/**
 * Calculate location similarity score (0-20)
 */
function calculateLocationSimilarity(zone1, zone2) {
    if (!zone1 || !zone2) return 0;

    if (zone1 === zone2) return 20;

    const neighbors = ZONE_NEIGHBORS[zone1] || [];
    if (neighbors.includes(zone2)) return 10;

    return 0;
}

/**
 * Calculate time similarity score (0-10)
 */
function calculateTimeSimilarity(date1, date2) {
    const diff = Math.abs(new Date(date1) - new Date(date2));
    const hours = diff / (1000 * 60 * 60);

    if (hours < 1) return 10;
    if (hours < 6) return 7;
    if (hours < 24) return 5;
    return 0;
}

/**
 * Calculate comprehensive match score
 */
function calculateMatchScore(lostItem, foundItem) {
    // Image similarity (0-40)
    const imageSim = calculateImageSimilarity(
        lostItem.imageFeatures,
        foundItem.imageFeatures
    );
    const imageScore = imageSim.total || 0;

    // Text similarity (0-30)
    const textScore = calculateTextSimilarity(
        lostItem.textFeatures,
        foundItem.textFeatures
    );

    // Location similarity (0-20)
    const locationScore = calculateLocationSimilarity(
        lostItem.zone,
        foundItem.zone
    );

    // Time similarity (0-10)
    const timeScore = calculateTimeSimilarity(
        lostItem.createdAt,
        foundItem.createdAt
    );

    const finalScore = imageScore + textScore + locationScore + timeScore;

    return {
        imageScore,
        imageBreakdown: imageSim,
        textScore,
        locationScore,
        timeScore,
        finalScore: Math.round(finalScore * 100) / 100
    };
}

/**
 * Find matches for a lost item
 * NO PRE-FILTERS - scores all candidates
 */
async function findMatches(lostItem, allFoundItems) {
    const matches = allFoundItems.map(foundItem => {
        const scores = calculateMatchScore(lostItem, foundItem);

        // Debug logging
        console.log(`\n--- Match Candidate: ${foundItem.title} ---`);
        console.log('Image Score:', scores.imageScore);
        console.log('  - Color:', scores.imageBreakdown.colorScore);
        console.log('  - Brightness:', scores.imageBreakdown.brightScore);
        console.log('  - Edge:', scores.imageBreakdown.edgeScore);
        console.log('Text Score:', scores.textScore);
        console.log('Location Score:', scores.locationScore);
        console.log('Time Score:', scores.timeScore);
        console.log('FINAL SCORE:', scores.finalScore);

        return {
            item: foundItem,
            ...scores
        };
    });

    // Sort by final score (highest first)
    matches.sort((a, b) => b.finalScore - a.finalScore);

    // Filter by minimum threshold and return top 3
    return matches
        .filter(m => m.finalScore > 40)
        .slice(0, 3);
}

module.exports = {
    calculateMatchScore,
    findMatches
};
