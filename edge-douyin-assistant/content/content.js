chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'INITIATE_SELECTION') {
        initiateSelection();
    } else if (request.type === 'SHOW_NOTIFICATION') {
        // 基础通知
        showTemporaryNotification(request.data.message);
    } else if (request.type === 'SHOW_SMART_NOTIFICATION') {
        // 智能通知（带AI分析结果）
        showSmartNotification(request.data.analysis, request.data.reply, request.data.timestamp);
    }
});

function initiateSelection() {
    if (document.getElementById('selection-overlay-ext')) return;

    const overlay = document.createElement('div');
    overlay.id = 'selection-overlay-ext';
    document.body.appendChild(overlay);

    let startX, startY, selectionBox;

    const onMouseDown = (e) => {
        startX = e.clientX;
        startY = e.clientY;
        selectionBox = document.createElement('div');
        selectionBox.id = 'selection-box-ext';
        Object.assign(selectionBox.style, {
            left: `${startX}px`, top: `${startY}px`,
        });
        document.body.appendChild(selectionBox);
        overlay.addEventListener('mousemove', onMouseMove);
    };

    const onMouseMove = (e) => {
        const width = e.clientX - startX;
        const height = e.clientY - startY;
        selectionBox.style.width = `${Math.abs(width)}px`;
        selectionBox.style.height = `${Math.abs(height)}px`;
        selectionBox.style.left = `${width > 0 ? startX : e.clientX}px`;
        selectionBox.style.top = `${height > 0 ? startY : e.clientY}px`;
    };

    const onMouseUp = (e) => {
        overlay.remove();
        if (selectionBox) {
            const rect = {
                x: parseInt(selectionBox.style.left),
                y: parseInt(selectionBox.style.top),
                width: parseInt(selectionBox.style.width),
                height: parseInt(selectionBox.style.height)
            };
            selectionBox.remove();
            
            if (rect.width > 0 && rect.height > 0) {
                 chrome.runtime.sendMessage({ type: 'SAVE_REGION', data: rect });
            }
        }
        // 清理事件监听器
        overlay.removeEventListener('mousemove', onMouseMove);
    };

    overlay.addEventListener('mousedown', onMouseDown, { once: true });
    overlay.addEventListener('mouseup', onMouseUp, { once: true });
}

function showTemporaryNotification(message) {
    const notification = document.createElement('div');
    Object.assign(notification.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        padding: '12px 20px',
        backgroundColor: '#4CAF50',
        color: 'white',
        borderRadius: '5px',
        zIndex: '2147483647',
        fontSize: '16px',
        boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
    });
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.remove();
    }, 2500);
}

function showSmartNotification(analysis, reply, timestamp) {
    const container = document.createElement('div');
    Object.assign(container.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '350px',
        backgroundColor: 'white',
        borderRadius: '8px',
        zIndex: '2147483647',
        fontSize: '14px',
        boxShadow: '0 6px 20px rgba(0,0,0,0.3)',
        border: '1px solid #e0e0e0'
    });

    container.innerHTML = `
        <div style="padding: 15px; border-bottom: 1px solid #f0f0f0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px 8px 0 0;">
            <div style="font-weight: bold; font-size: 16px;">🤖 AI 智能分析</div>
            <div style="font-size: 12px; opacity: 0.9;">${timestamp}</div>
        </div>
        <div style="padding: 15px;">
            <div style="margin-bottom: 12px;">
                <div style="font-weight: bold; color: #333; margin-bottom: 5px;">📊 分析结果:</div>
                <div style="color: #666; line-height: 1.4;">${analysis}</div>
            </div>
            <div style="margin-bottom: 12px;">
                <div style="font-weight: bold; color: #333; margin-bottom: 5px;">💡 智能建议:</div>
                <div style="color: #2196F3; line-height: 1.4; font-style: italic;">${reply}</div>
            </div>
            <div style="text-align: right; margin-top: 15px;">
                <button onclick="this.parentElement.parentElement.remove()" style="
                    background: #f44336; 
                    color: white; 
                    border: none; 
                    padding: 6px 12px; 
                    border-radius: 4px; 
                    cursor: pointer; 
                    font-size: 12px;
                ">关闭</button>
            </div>
        </div>
    `;

    document.body.appendChild(container);
    
    // 15秒后自动关闭
    setTimeout(() => {
        if (container.parentElement) {
            container.remove();
        }
    }, 15000);
}