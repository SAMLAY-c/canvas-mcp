/**
 * Google Gemini API集成模块
 * 用于图像分析和智能回复生成
 */

// Gemini API 配置
const GEMINI_CONFIG = {
    API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
    MODEL: 'gemini-1.5-flash',
    MAX_RETRIES: 2,
    TIMEOUT: 30000
};

/**
 * 从图像数据URL转换为Base64编码
 * @param {string} imageDataUrl - 图像的Data URL
 * @returns {string} - Base64编码的图像数据
 */
function imageDataToBase64(imageDataUrl) {
    // 移除Data URL前缀，只保留Base64部分
    return imageDataUrl.split(',')[1];
}

/**
 * 调用Gemini API分析图像
 * @param {string} imageDataUrl - 图像的Data URL
 * @param {string} apiKey - Gemini API密钥
 * @param {string} prompt - 分析提示词
 * @returns {Promise<object>} - Gemini API响应
 */
export async function analyzeImageWithGemini(imageDataUrl, apiKey, prompt = "请详细描述这张图片的内容，包括文字、人物、物体、场景等。") {
    const base64Image = imageDataToBase64(imageDataUrl);
    
    const requestBody = {
        contents: [{
            parts: [
                {
                    text: prompt
                },
                {
                    inline_data: {
                        mime_type: "image/webp",
                        data: base64Image
                    }
                }
            ]
        }],
        generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
        }
    };

    const url = `${GEMINI_CONFIG.API_URL}?key=${apiKey}`;
    
    for (let attempt = 1; attempt <= GEMINI_CONFIG.MAX_RETRIES; attempt++) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), GEMINI_CONFIG.TIMEOUT);
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Gemini API错误 (${response.status}): ${errorText}`);
            }
            
            const result = await response.json();
            
            if (result.error) {
                throw new Error(`Gemini API错误: ${result.error.message}`);
            }
            
            return result;
            
        } catch (error) {
            console.warn(`Gemini API调用失败 (尝试 ${attempt}/${GEMINI_CONFIG.MAX_RETRIES}):`, error.message);
            
            if (attempt === GEMINI_CONFIG.MAX_RETRIES) {
                throw new Error(`Gemini API调用失败: ${error.message}`);
            }
            
            // 指数退避重试
            const delay = Math.pow(2, attempt) * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

/**
 * 生成智能回复建议
 * @param {string} imageDescription - 图像描述
 * @param {string} context - 上下文信息
 * @param {string} apiKey - Gemini API密钥
 * @returns {Promise<string>} - 智能回复建议
 */
export async function generateSmartReply(imageDescription, context, apiKey) {
    const prompt = `
基于以下信息，生成一个合适的回复：

图像描述：${imageDescription}
上下文：${context}

请生成一个自然、友好的回复，可以包括：
1. 对图像内容的评论
2. 相关的建议或问题
3. 适当的表情符号

回复应该简洁明了，不超过200字。
`;

    const requestBody = {
        contents: [{
            parts: [{
                text: prompt
            }]
        }],
        generationConfig: {
            temperature: 0.8,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 256,
        }
    };

    const url = `${GEMINI_CONFIG.API_URL}?key=${apiKey}`;
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            throw new Error(`Gemini API错误: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.error) {
            throw new Error(`Gemini API错误: ${result.error.message}`);
        }
        
        return result.candidates[0].content.parts[0].text;
        
    } catch (error) {
        console.error('生成智能回复失败:', error);
        throw error;
    }
}

/**
 * 验证API密钥格式
 * @param {string} apiKey - Gemini API密钥
 * @returns {boolean} - 密钥是否有效
 */
export function validateApiKey(apiKey) {
    return typeof apiKey === 'string' && 
           apiKey.trim().length > 0 && 
           apiKey.startsWith('AIza');
}

/**
 * 保存API密钥到本地存储
 * @param {string} apiKey - Gemini API密钥
 */
export async function saveApiKey(apiKey) {
    if (!validateApiKey(apiKey)) {
        throw new Error('无效的API密钥格式');
    }
    
    await chrome.storage.local.set({ geminiApiKey: apiKey });
    console.log('Gemini API密钥已保存');
}

/**
 * 从本地存储获取API密钥
 * @returns {Promise<string|null>} - API密钥或null
 */
export async function getApiKey() {
    const result = await chrome.storage.local.get('geminiApiKey');
    return result.geminiApiKey || null;
}