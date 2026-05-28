/**
 * Common stopwords to filter out
 */
const STOPWORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
    'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those',
    'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'his', 'her',
    'its', 'our', 'their'
]);

/**
 * Extract keywords from text
 */
function extractKeywords(text) {
    if (!text) return [];

    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ') // Remove punctuation
        .split(/\s+/)
        .filter(word => word.length > 2 && !STOPWORDS.has(word))
        .filter((word, index, self) => self.indexOf(word) === index); // Unique
}

/**
 * Extract text features from item data
 */
function extractTextFeatures(title, description, category, color) {
    const allText = [title, description, category, color]
        .filter(Boolean)
        .join(' ');

    const keywords = extractKeywords(allText);

    return { keywords };
}

/**
 * Calculate text similarity score (0-30)
 */
function calculateTextSimilarity(features1, features2) {
    if (!features1?.keywords || !features2?.keywords) return 0;

    const keywords1 = new Set(features1.keywords);
    const keywords2 = new Set(features2.keywords);

    // Count common keywords
    let commonCount = 0;
    keywords1.forEach(word => {
        if (keywords2.has(word)) commonCount++;
    });

    const maxKeywords = Math.max(keywords1.size, keywords2.size);
    if (maxKeywords === 0) return 0;

    const similarity = commonCount / maxKeywords;
    const textScore = similarity * 30;

    return Math.round(textScore * 100) / 100;
}

module.exports = {
    extractTextFeatures,
    calculateTextSimilarity
};
