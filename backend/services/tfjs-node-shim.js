const tf = require('@tensorflow/tfjs');
require('@tensorflow/tfjs-backend-cpu');
const sharp = require('sharp');

// ============================================================
// Mimic tf.node.decodeImage using sharp (works everywhere)
// ============================================================
tf.node = tf.node || {};

tf.node.decodeImage = async (input, channels) => {
    // input can be file path or Buffer
    let buffer;
    if (typeof input === 'string') {
        buffer = require('fs').readFileSync(input);
    } else {
        buffer = input;
    }
    let pipeline = sharp(buffer);
    if (channels === 3) {
        pipeline = pipeline.ensureAlpha(0).raw();  // remove alpha
    } else if (channels === 4) {
        pipeline = pipeline.ensureAlpha().raw();
    } else {
        pipeline = pipeline.raw();
    }
    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    const tensor = tf.tensor3d(data, [info.height, info.width, info.channels], 'int32');
    return tensor;
};

module.exports = tf;