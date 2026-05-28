const Jimp = require('jimp');

/**
 * Extract image features from buffer
 * Returns: { avgR, avgG, avgB, brightness, edgeHash }
 */
async function extractImageFeatures(buffer) {
    try {
        const image = await Jimp.read(buffer);

        // Resize to 64x64 for consistent processing
        image.resize(64, 64);

        let totalR = 0, totalG = 0, totalB = 0;
        const pixels = [];

        // Scan all pixels
        image.scan(0, 0, 64, 64, function (x, y, idx) {
            const r = this.bitmap.data[idx + 0];
            const g = this.bitmap.data[idx + 1];
            const b = this.bitmap.data[idx + 2];

            totalR += r;
            totalG += g;
            totalB += b;

            // Grayscale for edge detection
            const gray = (r + g + b) / 3;
            pixels.push(gray);
        });

        const pixelCount = 64 * 64;
        const avgR = Math.round(totalR / pixelCount);
        const avgG = Math.round(totalG / pixelCount);
        const avgB = Math.round(totalB / pixelCount);
        const brightness = Math.round((avgR + avgG + avgB) / 3);

        // Compute edge hash (8x8 downscale)
        const edgeHash = computeEdgeHash(pixels);

        return {
            avgR,
            avgG,
            avgB,
            brightness,
            edgeHash
        };
    } catch (error) {
        console.error('Image processing error:', error);
        throw error;
    }
}

/**
 * Compute simple perceptual hash for edge detection
 * Downscale 64x64 grayscale to 8x8 and threshold
 */
function computeEdgeHash(pixels) {
    const hash = [];

    // Downscale to 8x8 by averaging blocks
    for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
            let blockSum = 0;

            // Average 8x8 block from 64x64
            for (let by = 0; by < 8; by++) {
                for (let bx = 0; bx < 8; bx++) {
                    const px = x * 8 + bx;
                    const py = y * 8 + by;
                    blockSum += pixels[py * 64 + px];
                }
            }

            hash.push(blockSum / 64);
        }
    }

    // Threshold by mean
    const mean = hash.reduce((a, b) => a + b, 0) / hash.length;
    const binaryHash = hash.map(v => v > mean ? '1' : '0').join('');

    return binaryHash;
}

/**
 * Calculate color distance (Euclidean in RGB space)
 */
function colorDistance(f1, f2) {
    const dr = f1.avgR - f2.avgR;
    const dg = f1.avgG - f2.avgG;
    const db = f1.avgB - f2.avgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Calculate Hamming distance between two binary strings
 */
function hammingDistance(hash1, hash2) {
    if (!hash1 || !hash2 || hash1.length !== hash2.length) return 64;

    let distance = 0;
    for (let i = 0; i < hash1.length; i++) {
        if (hash1[i] !== hash2[i]) distance++;
    }
    return distance;
}

/**
 * Calculate image similarity score (0-40)
 */
function calculateImageSimilarity(features1, features2) {
    if (!features1 || !features2) return 0;

    // Color similarity (0-15)
    const colorDist = colorDistance(features1, features2);
    const maxColorDist = 441; // sqrt(255^2 + 255^2 + 255^2)
    const colorSim = 1 - (colorDist / maxColorDist);
    const colorScore = colorSim * 15;

    // Brightness similarity (0-10)
    const brightDiff = Math.abs(features1.brightness - features2.brightness);
    const brightSim = 1 - (brightDiff / 255);
    const brightScore = brightSim * 10;

    // Edge similarity (0-15)
    const hammingDist = hammingDistance(features1.edgeHash, features2.edgeHash);
    const edgeSim = 1 - (hammingDist / 64);
    const edgeScore = edgeSim * 15;

    const totalImageScore = colorScore + brightScore + edgeScore;

    return {
        colorScore: Math.round(colorScore * 100) / 100,
        brightScore: Math.round(brightScore * 100) / 100,
        edgeScore: Math.round(edgeScore * 100) / 100,
        total: Math.round(totalImageScore * 100) / 100
    };
}

module.exports = {
    extractImageFeatures,
    calculateImageSimilarity
};
