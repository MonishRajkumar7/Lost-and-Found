import { calculateImageSimilarity } from './imageFeatures';

// Stopwords for text processing
const STOPWORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were'
]);

/**
 * Extract keywords from text
 */
function extractKeywords(text) {
    if (!text) return [];

    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(word => word.length > 2 && !STOPWORDS.has(word))
        .filter((word, index, self) => self.indexOf(word) === index);
}

/**
 * Calculate text similarity (0-30)
 */
function calculateTextSimilarity(item1, item2) {
    const text1 = [item1.title, item1.category, item1.color].filter(Boolean).join(' ');
    const text2 = [item2.title, item2.category, item2.color].filter(Boolean).join(' ');

    const keywords1 = new Set(extractKeywords(text1));
    const keywords2 = new Set(extractKeywords(text2));

    let commonCount = 0;
    keywords1.forEach(word => {
        if (keywords2.has(word)) commonCount++;
    });

    const maxKeywords = Math.max(keywords1.size, keywords2.size);
    if (maxKeywords === 0) return 0;

    return Math.round((commonCount / maxKeywords) * 30 * 100) / 100;
}

/**
 * Calculate location similarity (0-20)
 */
const ZONE_NEIGHBORS = {
    'Library': ['Canteen', 'Labs'],
    'Canteen': ['Library', 'Hostel'],
    'Labs': ['Library', 'Sports'],
    'Hostel': ['Canteen', 'Parking'],
    'Sports': ['Labs', 'Parking'],
    'Parking': ['Hostel', 'Sports']
};

function calculateLocationSimilarity(zone1, zone2) {
    if (!zone1 || !zone2) return 0;
    if (zone1 === zone2) return 20;

    const neighbors = ZONE_NEIGHBORS[zone1] || [];
    if (neighbors.includes(zone2)) return 10;

    return 0;
}

/**
 * Calculate time similarity (0-10)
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
export function calculateMatchScore(item1, item2) {
    // EXACT IMAGE MATCH CHECK (Bonus: +50 points)
    // If the user uploads the EXACT same image file, it's a guaranteed match
    let exactImageBonus = 0;
    if (item1.image && item2.image && item1.image === item2.image) {
        exactImageBonus = 50;
        console.log('🎯 EXACT IMAGE MATCH DETECTED! +50 bonus');
    }

    // Image similarity (0-40)
    const imageSim = calculateImageSimilarity(
        item1.imageFeatures,
        item2.imageFeatures
    );
    const imageScore = imageSim.total || 0;

    // Text similarity (0-30)
    const textScore = calculateTextSimilarity(item1, item2);

    // Location similarity (0-20)
    const locationScore = calculateLocationSimilarity(item1.zone, item2.zone);

    // Time similarity (0-10)
    const timeScore = calculateTimeSimilarity(item1.date, item2.date);

    const finalScore = exactImageBonus + imageScore + textScore + locationScore + timeScore;

    console.log(`\n--- Match: ${item2.title} ---`);
    if (exactImageBonus > 0) console.log('⭐ Exact Image Bonus:', exactImageBonus);
    console.log('Image:', imageScore, imageSim.breakdown);
    console.log('Text:', textScore);
    console.log('Location:', locationScore);
    console.log('Time:', timeScore);
    console.log('FINAL:', Math.round(finalScore * 100) / 100);

    return {
        imageScore,
        textScore,
        locationScore,
        timeScore,
        exactImageBonus,
        finalScore: Math.round(finalScore * 100) / 100
    };
}

/**
 * Find matches - NO PRE-FILTERS
 */
export function findMatches(newItem, allItems) {
    const targetType = newItem.type === 'lost' ? 'found' : 'lost';

    const candidates = allItems.filter(item => item.type === targetType);

    console.log(`\n========== MATCHING: ${newItem.title} ==========`);
    console.log(`Candidates: ${candidates.length}`);

    const matches = candidates.map(candidate => ({
        item: candidate,
        ...calculateMatchScore(newItem, candidate)
    }));

    // Sort by score and filter threshold
    return matches
        .filter(m => m.finalScore > 40)
        .sort((a, b) => b.finalScore - a.finalScore)
        .slice(0, 3);
}
