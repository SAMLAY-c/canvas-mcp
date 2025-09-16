import { calculateHash, hammingDistance } from './utils/image-hash.js';
import { cropImage } from './utils/crop-helper.js';
import { analyzeImageWithGemini, generateSmartReply, getApiKey, validateApiKey } from './utils/gemini-api.js';

// --- 配置项 (2025 推荐值) ---
const CHECK_INTERVAL = 1500;
const CHANGE_THRESHOLD = 3;
const IMG_FORMAT = 'webp';
const IMG_QUALITY = 80;

// --- 状态变量 ---
let isMonitoring = false;
let monitorIntervalId = null;
let lastImageHash = null;
let detectionCount = 0;
let aiAnalysisCount = 0;

// --- Service Worker Keep-Alive ---
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({ 
        isMonitoring: false,
        detectionCount: 0,
        aiAnalysisCount: 0
    }); // 初始化状态
    chrome.alarms.create('keepAlive', { periodInMinutes: 1 });
});

chrome.alarms.onAlarm.addListener(alarm => {
    if (alarm.name === 'keepAlive') {
        console.log('♥ 保活心跳 ♥');
    }
});

// --- 消息监听器 ---
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'TOGGLE_MONITORING') {
        isMonitoring ? stopMonitoring() : startMonitoring();
    } else if (request.type === 'SAVE_REGION') {
        chrome.storage.local.set({ monitorRegion: request.data }, () => {
            console.log('监控区域已保存:', request.data);
            if (isMonitoring) {
                console.log('重置监控以应用新区域...');
                stopMonitoring().then(startMonitoring);
            }
        });
    } else if (request.type === 'UPDATE_API_KEY') {
        console.log('API密钥已更新');
        // 可以在这里重新初始化一些状态
    }
    return true; // 表示异步响应
});


// --- 核心监控函数 ---
async function startMonitoring() {
    console.log('--- 开始监控 ---');
    const { monitorRegion } = await chrome.storage.local.get('monitorRegion');
    if (!monitorRegion) {
        console.warn('无法开始监控：请先设置监控区域。');
        return;
    }
    
    isMonitoring = true;
    await chrome.storage.local.set({ isMonitoring: true });
    
    // 重置计数器
    detectionCount = 0;
    aiAnalysisCount = 0;
    await updateStats();
    
    try {
        console.log('正在初始化基准图像...');
        const initialScreenshot = await chrome.tabs.captureVisibleTab(null, { format: IMG_FORMAT, quality: IMG_QUALITY });
        const initialCropped = await cropImage(initialScreenshot, monitorRegion);
        lastImageHash = await calculateHash(initialCropped);
        console.log('初始化哈希值:', lastImageHash);
    } catch (error) {
        console.error('初始化失败:', error);
        await stopMonitoring();
        return;
    }

    monitorIntervalId = setInterval(monitorLoop, CHECK_INTERVAL);
    chrome.runtime.sendMessage({ type: 'MONITORING_STATE_CHANGED', data: { isMonitoring: true } });
}

async function stopMonitoring() {
    console.log('--- 停止监控 ---');
    clearInterval(monitorIntervalId);
    monitorIntervalId = null;
    lastImageHash = null;
    isMonitoring = false;
    await chrome.storage.local.set({ isMonitoring: false });
    chrome.runtime.sendMessage({ type: 'MONITORING_STATE_CHANGED', data: { isMonitoring: false } });
}

async function monitorLoop() {
    if (!isMonitoring) return;

    try {
        const { monitorRegion } = await chrome.storage.local.get('monitorRegion');
        if (!monitorRegion) {
            console.warn('监控循环中止：区域丢失。');
            await stopMonitoring();
            return;
        }

        const screenshot = await chrome.tabs.captureVisibleTab(null, { format: IMG_FORMAT, quality: IMG_QUALITY });
        const croppedImage = await cropImage(screenshot, monitorRegion);
        const currentHash = await calculateHash(croppedImage);

        if (lastImageHash && currentHash !== lastImageHash) {
            const distance = hammingDistance(lastImageHash, currentHash);
            console.log(`当前哈希: ${currentHash}, 汉明距离: ${distance}`);
            
            if (distance > CHANGE_THRESHOLD) {
                console.log(`%c检测到显著变化！(距离: ${distance})`, 'color: green; font-weight: bold;');
                lastImageHash = currentHash;
                detectionCount++;
                await updateStats();
                await handleImageChange(croppedImage);
            }
        } else if (!lastImageHash) {
            // 以防万一初始化失败
            lastImageHash = currentHash;
        }
    } catch (error) {
        console.error('监控循环中发生错误:', error);
        await stopMonitoring();
    }
}

async function handleImageChange(changedImageDataUrl) {
    console.log('正在处理变化的图像...');
    
    try {
        // 检查是否配置了Gemini API密钥
        const apiKey = await getApiKey();
        if (!apiKey || !validateApiKey(apiKey)) {
            console.warn('未配置有效的Gemini API密钥，使用基础通知模式');
            showBasicNotification();
            return;
        }

        // 使用Gemini分析图像
        console.log('正在调用Gemini API分析图像...');
        const analysisPrompt = "请详细分析这张图片的内容，包括：1) 主要人物和物体 2) 文字内容 3) 场景描述 4) 情感或动作分析 5) 可能的互动建议";
        
        const geminiResponse = await analyzeImageWithGemini(changedImageDataUrl, apiKey, analysisPrompt);
        const analysisText = geminiResponse.candidates[0].content.parts[0].text;
        
        console.log('Gemini分析结果:', analysisText);
        
        // 生成智能回复建议
        const smartReply = await generateSmartReply(analysisText, '检测到页面变化', apiKey);
        console.log('智能回复建议:', smartReply);
        
        // 显示智能分析结果
        aiAnalysisCount++;
        await updateStats();
        await showSmartNotification(analysisText, smartReply);
        
    } catch (error) {
        console.error('Gemini分析失败:', error);
        console.log('回退到基础通知模式');
        showBasicNotification();
    }
}

async function updateStats() {
    await chrome.storage.local.set({ detectionCount, aiAnalysisCount });
    
    // 通知popup更新统计信息
    try {
        chrome.runtime.sendMessage({
            type: 'STATS_UPDATED',
            data: { detectionCount, aiAnalysisCount }
        });
    } catch (e) {
        // popup可能未打开，忽略错误
    }
}

async function showSmartNotification(analysis, reply) {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) {
            chrome.tabs.sendMessage(tab.id, {
                type: 'SHOW_SMART_NOTIFICATION',
                data: {
                    analysis: analysis,
                    reply: reply,
                    timestamp: new Date().toLocaleString()
                }
            });
        }
    } catch (e) {
        console.error("发送智能通知失败", e);
    }
}

async function showBasicNotification() {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) {
            chrome.tabs.sendMessage(tab.id, {
                type: 'SHOW_NOTIFICATION',
                data: { message: '检测到视觉变化！' }
            });
        }
    } catch (e) {
        console.error("发送基础通知失败", e);
    }
}