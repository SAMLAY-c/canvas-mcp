const selectAreaBtn = document.getElementById('select-area-btn');
const toggleMonitorBtn = document.getElementById('toggle-monitor-btn');
const statusText = document.getElementById('status-text');
const apiKeyInput = document.getElementById('api-key');
const saveApiBtn = document.getElementById('save-api-btn');
const apiStatus = document.getElementById('api-status');
const statsText = document.getElementById('stats-text');

// 初始化UI状态
chrome.storage.local.get(['isMonitoring', 'geminiApiKey', 'detectionCount', 'aiAnalysisCount'], (result) => {
    updateUI(result.isMonitoring || false);
    updateApiKeyStatus(result.geminiApiKey || '');
    updateStats(result.detectionCount || 0, result.aiAnalysisCount || 0);
});

selectAreaBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.sendMessage(tab.id, { type: 'INITIATE_SELECTION' });
    window.close();
});

toggleMonitorBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'TOGGLE_MONITORING' });
});

// API密钥保存功能
saveApiBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();
    if (!apiKey) {
        updateApiKeyStatus('', '请输入API密钥', 'error');
        return;
    }
    
    try {
        // 验证API密钥格式
        if (!apiKey.startsWith('AIza')) {
            throw new Error('API密钥格式不正确');
        }
        
        await chrome.storage.local.set({ geminiApiKey: apiKey });
        updateApiKeyStatus(apiKey, '密钥已保存', 'success');
        
        // 发送消息给background.js更新密钥
        chrome.runtime.sendMessage({ type: 'UPDATE_API_KEY', data: { apiKey } });
        
    } catch (error) {
        updateApiKeyStatus('', error.message, 'error');
    }
});

// 监听来自background.js的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'MONITORING_STATE_CHANGED') {
        updateUI(request.data.isMonitoring);
    } else if (request.type === 'STATS_UPDATED') {
        updateStats(request.data.detectionCount, request.data.aiAnalysisCount);
    }
});

function updateUI(isMonitoring) {
    if (isMonitoring) {
        toggleMonitorBtn.textContent = '停止监控';
        statusText.textContent = '状态：监控中...';
        statusText.style.color = 'green';
    } else {
        toggleMonitorBtn.textContent = '开始监控';
        statusText.textContent = '状态：已停止';
        statusText.style.color = '#666';
    }
}

function updateApiKeyStatus(apiKey, message, type = '') {
    if (apiKey) {
        apiKeyInput.value = apiKey;
        apiStatus.textContent = '✓ 已配置';
        apiStatus.className = 'status-text success';
    } else {
        apiKeyInput.value = '';
        apiStatus.textContent = message || '未配置';
        apiStatus.className = `status-text ${type}`;
    }
}

function updateStats(detectionCount, aiAnalysisCount) {
    statsText.textContent = `检测次数: ${detectionCount} | AI分析: ${aiAnalysisCount}`;
}