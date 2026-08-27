const { pipeline, RawImage } = require('@xenova/transformers');
const sharp = require('sharp');
const fs = require('fs');
const crypto = require('crypto');

let extractor = null;
let modelLoaded = false;

// ============================================
// 1. CACHE (Content-based MD5 Hash)
// ============================================
const featureCache = new Map();
const CACHE_MAX_SIZE = 5000;

const getCacheKey = async (imagePath) => {
    try {
        const fileBuffer = await fs.promises.readFile(imagePath);
        return crypto.createHash('md5').update(fileBuffer).digest('hex');
    } catch (err) {
        return imagePath;
    }
};

const getCachedFeature = (key) => {
    if (featureCache.has(key)) {
        const cached = featureCache.get(key);
        if (Date.now() - cached.timestamp < 3600000 * 24) {
            return cached.data;
        }
        featureCache.delete(key);
    }
    return null;
};

const setCachedFeature = (key, data) => {
    if (featureCache.size >= CACHE_MAX_SIZE) {
        const firstKey = featureCache.keys().next().value;
        featureCache.delete(firstKey);
    }
    featureCache.set(key, { data, timestamp: Date.now() });
};

// ============================================
// 2. LOAD CLIP MODEL
// ============================================
const loadModel = async () => {
    if (extractor) return { extractor };
    try {
        console.log('🔄 Loading Industry Standard CLIP Model (ViT-B/32)...');
        extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch32');
        modelLoaded = true;
        console.log('✅ CLIP Model successfully loaded!');
        return { extractor };
    } catch (error) {
        console.error('❌ Failed to load CLIP model:', error);
        throw error;
    }
};

// ============================================
// 3. IMAGE VALIDATION & QUALITY CHECK
// ============================================
const checkImageQuality = async (imagePath) => {
    try {
        const stats = await fs.promises.stat(imagePath);
        if (stats.size > 25 * 1024 * 1024) {
            return { valid: false, reason: 'File too large (max 25MB)' };
        }

        const metadata = await sharp(imagePath).metadata();
        if (!metadata.width || !metadata.height) {
            return { valid: false, reason: 'Corrupt or unreadable image metadata' };
        }

        if (metadata.width < 32 || metadata.height < 32) {
            return { valid: false, reason: 'Image resolution too low (min 32x32)' };
        }

        return { valid: true };
    } catch (error) {
        return { valid: false, reason: 'Invalid or corrupt image file' };
    }
};

// ============================================
// 4. L2 VECTOR NORMALIZATION
// ============================================
const normalizeVector = (vec) => {
    const norm = Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));
    if (norm === 0) return vec;
    return vec.map(v => v / norm);
};

// ============================================
// 5. EXTRACT CLIP EMBEDDING (FIXED)
// ============================================
const extractClipFeatures = async (imagePath) => {
    try {
        const { extractor: model } = await loadModel();

        // 1. Preprocess with sharp: flatten alpha, resize to 224x224, get raw RGB pixels
        const { data, info } = await sharp(imagePath)
            .flatten({ background: { r: 255, g: 255, b: 255 } })
            .resize(224, 224, { fit: 'cover' })
            .raw()
            .toBuffer({ resolveWithObject: true });

        // 2. Create RawImage object from raw pixel data (Uint8Array)
        const image = new RawImage(data, info.width, info.height, info.channels);

        // 3. Run the CLIP model
        const output = await model(image);

        let rawVec = [];
        if (output && output.data) {
            rawVec = Array.from(output.data);
        } else if (Array.isArray(output)) {
            rawVec = output.flat();
        }

        rawVec = rawVec.slice(0, 512).map(v => Number(v));
        return normalizeVector(rawVec);
    } catch (error) {
        console.error('CLIP extraction error:', error.message);
        return new Array(512).fill(0);
    }
};

// ============================================
// 6. EXTRACT COLOR HISTOGRAM FEATURES
// ============================================
const extractColorFeatures = async (imagePath) => {
    try {
        const { data } = await sharp(imagePath)
            .flatten({ background: { r: 255, g: 255, b: 255 } })
            .resize(64, 64, { fit: 'fill' })
            .raw()
            .toBuffer({ resolveWithObject: true });

        const totalPixels = data.length / 3;
        let rSum = 0, gSum = 0, bSum = 0;

        for (let i = 0; i < data.length; i += 3) {
            rSum += data[i];
            gSum += data[i + 1];
            bSum += data[i + 2];
        }

        const rMean = rSum / totalPixels / 255;
        const gMean = gSum / totalPixels / 255;
        const bMean = bSum / totalPixels / 255;

        let rVar = 0, gVar = 0, bVar = 0;
        for (let i = 0; i < data.length; i += 3) {
            rVar += Math.pow((data[i] / 255) - rMean, 2);
            gVar += Math.pow((data[i + 1] / 255) - gMean, 2);
            bVar += Math.pow((data[i + 2] / 255) - bMean, 2);
        }

        const colorVec = [
            rMean, gMean, bMean,
            Math.sqrt(rVar / totalPixels),
            Math.sqrt(gVar / totalPixels),
            Math.sqrt(bVar / totalPixels)
        ];

        return normalizeVector(colorVec);
    } catch (error) {
        console.error('Color feature extraction failed:', error.message);
        return new Array(6).fill(0);
    }
};

// ============================================
// 7. MAIN FEATURE EXTRACTION (Cached)
// ============================================
const extractFeatures = async (imagePath) => {
    try {
        const quality = await checkImageQuality(imagePath);
        if (!quality.valid) throw new Error(quality.reason);

        const cacheKey = await getCacheKey(imagePath);
        const cached = getCachedFeature(cacheKey);
        if (cached) return cached;

        const clipVec = await extractClipFeatures(imagePath);
        const colorVec = await extractColorFeatures(imagePath);

        const result = {
            clipVector: clipVec,
            colorVector: colorVec,
            vector: [...clipVec, ...colorVec]
        };

        setCachedFeature(cacheKey, result);
        return result;
    } catch (error) {
        console.error('Feature extraction failed:', error.message);
        return {
            clipVector: new Array(512).fill(0),
            colorVector: new Array(6).fill(0),
            vector: new Array(518).fill(0)
        };
    }
};

// ============================================
// 8. COSINE SIMILARITY
// ============================================
const cosineSimilarity = (vecA, vecB) => {
    if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) return 0;
    let dot = 0, normA = 0, normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dot += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    if (normA === 0 || normB === 0) return 0;
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

// ============================================
// 9. HYBRID WEIGHTED MATCHING
// ============================================
const findMatchingItems = async (sourceItem, targetItems, options = {}) => {
    const THRESHOLD = options.threshold || 0.60;
    const matches = [];

    const sourceClip = sourceItem.clipVector || sourceItem.imageVector?.slice(0, 512);
    const sourceColor = sourceItem.colorVector || sourceItem.imageVector?.slice(512, 518);

    if (!sourceClip || sourceClip.length === 0) {
        console.warn('⚠️ Source item missing visual embeddings');
        return matches;
    }

    for (const target of targetItems) {
        const targetClip = target.clipVector || target.imageVector?.slice(0, 512);
        const targetColor = target.colorVector || target.imageVector?.slice(512, 518);

        if (!targetClip) continue;

        const clipSim = cosineSimilarity(sourceClip, targetClip);
        let colorSim = 0;
        if (sourceColor && targetColor) {
            colorSim = cosineSimilarity(sourceColor, targetColor);
        } else {
            colorSim = clipSim;
        }

        const finalScore = (clipSim * 0.85) + (colorSim * 0.15);

        if (finalScore >= THRESHOLD) {
            matches.push({
                item: target,
                similarity: parseFloat(finalScore.toFixed(4)),
                clipSimilarity: parseFloat(clipSim.toFixed(4)),
                colorSimilarity: parseFloat(colorSim.toFixed(4))
            });
        }
    }

    return matches.sort((a, b) => b.similarity - a.similarity);
};

// ============================================
// 10. BATCH PROCESSING
// ============================================
const extractFeaturesBatch = async (imagePaths) => {
    const results = [];
    for (const path of imagePaths) {
        const features = await extractFeatures(path);
        results.push(features);
    }
    return results;
};

module.exports = {
    loadModel,
    extractFeatures,
    extractFeaturesBatch,
    findMatchingItems,
    cosineSimilarity,
    checkImageQuality,
    isModelLoaded: () => modelLoaded,
};
