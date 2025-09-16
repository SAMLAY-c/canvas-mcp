/**
 * 将图像数据转换为灰度图的亮度数组 (2025年性能优化版)
 * @param {ImageData} imageData - 从Canvas获取的图像数据
 * @returns {Uint8Array} - 灰度值数组
 */
function toGrayscale(imageData) {
    const data = imageData.data;
    // SIMD 友好写法，利用位运算(>>6)代替除法(/64)
    return new Uint8Array(data.length >> 2).map((_, i) =>
      (data[i*4]*19 + data[i*4+1]*38 + data[i*4+2]*7) >> 6
    );
}

/**
 * 计算图像的差异哈希 (dHash)
 * @param {string} imageDataUrl - 图像的Data URL
 * @param {number} hashSize - 哈希的尺寸（例如8，会生成8x8的比较矩阵）
 * @returns {Promise<string>} - 64位的十六进制哈希字符串
 */
export async function calculateHash(imageDataUrl, hashSize = 8) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
            const canvas = new OffscreenCanvas(hashSize + 1, hashSize);
            const ctx = canvas.getContext('2d');
            ctx.drawImage(image, 0, 0, hashSize + 1, hashSize);
            
            const imageData = ctx.getImageData(0, 0, hashSize + 1, hashSize);
            const grayscale = toGrayscale(imageData);

            let hashBinary = '';
            for (let y = 0; y < hashSize; y++) {
                for (let x = 0; x < hashSize; x++) {
                    const index = y * (hashSize + 1) + x;
                    hashBinary += grayscale[index] > grayscale[index + 1] ? '1' : '0';
                }
            }

            let hashHex = '';
            for (let i = 0; i < hashBinary.length; i += 4) {
                hashHex += parseInt(hashBinary.substring(i, i + 4), 2).toString(16);
            }
            resolve(hashHex);
        };
        image.onerror = reject;
        image.src = imageDataUrl;
    });
}

/**
 * 计算两个哈希字符串的汉明距离
 * @param {string} hash1 - 十六进制哈希字符串1
 * @param {string} hash2 - 十六进制哈希字符串2
 * @returns {number} - 汉明距离
 */
export function hammingDistance(hash1, hash2) {
    if (hash1.length !== hash2.length) {
        throw new Error("Hashes must be of the same length");
    }

    let binary1 = '';
    let binary2 = '';
    for (let i = 0; i < hash1.length; i++) {
        binary1 += parseInt(hash1[i], 16).toString(2).padStart(4, '0');
        binary2 += parseInt(hash2[i], 16).toString(2).padStart(4, '0');
    }

    let distance = 0;
    for (let i = 0; i < binary1.length; i++) {
        if (binary1[i] !== binary2[i]) {
            distance++;
        }
    }
    return distance;
}