/**
 * Browser-based image feature extraction using Canvas API
 */

/**
 * Extract image features from a base64 image
 */
export async function extractImageFeatures(base64Image) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';

        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                // Resize to 64x64 for consistent processing
                canvas.width = 64;
                canvas.height = 64;
                ctx.drawImage(img, 0, 0, 64, 64);

                const imageData = ctx.getImageData(0, 0, 64, 64);
                const pixels = imageData.data;

                let totalR = 0, totalG = 0, totalB = 0;
                const grayscale = [];

                // Process pixels
                for (let i = 0; i < pixels.length; i += 4) {
                    const r = pixels[i];
                    const g = pixels[i + 1];
                    const b = pixels[i + 2];

                    totalR += r;
                    totalG += g;
                    totalB += b;

                    const gray = (r + g + b) / 3;
                    grayscale.push(gray);
                }

                const pixelCount = 64 * 64;
                const avgR = Math.round(totalR / pixelCount);
                const avgG = Math.round(totalG / pixelCount);
                const avgB = Math.round(totalB / pixelCount);
                const brightness = Math.round((avgR + avgG + avgB) / 3);

                // Compute edge hash
                const edgeHash = computeEdgeHash(grayscale);

                resolve({
                    avgR,
                    avgG,
                    avgB,
                    brightness,
                    edgeHash
                });
            } catch (error) {
                reject(error);
            }
        };

        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = base64Image;
    });
}

/**
 * Compute perceptual hash from grayscale pixels
 */
function computeEdgeHash(pixels) {
    const hash = [];

    // Downscale to 8x8 by averaging blocks
    for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
            let blockSum = 0;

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
    return hash.map(v => v > mean ? '1' : '0').join('');
}

/**
 * Calculate color distance
 */
function colorDistance(f1, f2) {
    const dr = f1.avgR - f2.avgR;
    const dg = f1.avgG - f2.avgG;
    const db = f1.avgB - f2.avgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Calculate Hamming distance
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
export function calculateImageSimilarity(features1, features2) {
    if (!features1 || !features2) return { total: 0, breakdown: {} };

    // Color similarity (0-15)
    const colorDist = colorDistance(features1, features2);
    const maxColorDist = 441;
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

    const total = colorScore + brightScore + edgeScore;

    return {
        total: Math.round(total * 100) / 100,
        breakdown: {
            color: Math.round(colorScore * 100) / 100,
            brightness: Math.round(brightScore * 100) / 100,
            edge: Math.round(edgeScore * 100) / 100
        }
    };
}
