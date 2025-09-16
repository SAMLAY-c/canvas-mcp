# 智能监控助手 - Gemini AI集成版

一个基于本地视觉变化检测和Google Gemini AI分析的Chrome扩展。

## 功能特性

### 🎯 核心功能
- **视觉变化检测**: 使用图像哈希算法检测页面指定区域的视觉变化
- **AI智能分析**: 集成Google Gemini API进行图像内容分析
- **智能回复建议**: 基于分析结果生成互动建议
- **实时监控**: 可配置的监控间隔和敏感度设置

### 🤖 AI功能
- 图像内容识别（文字、人物、物体、场景）
- 情感和动作分析
- 智能互动建议生成
- 多轮对话支持

### 📊 统计信息
- 检测次数统计
- AI分析次数统计
- 实时状态显示

## 安装和使用

### 1. 获取Gemini API密钥
1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 创建新的API密钥
3. 复制密钥（以`AIza`开头）

### 2. 安装扩展
1. 打开Chrome/Edge浏览器
2. 访问 `chrome://extensions/`
3. 启用"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目文件夹

### 3. 配置使用
1. 点击扩展图标打开弹窗
2. 输入你的Gemini API密钥并保存
3. 点击"设置监控区域"选择要监控的页面区域
4. 点击"开始监控"启动检测

## 文件结构

```
edge-douyin-assistant/
├── manifest.json                 # 扩展配置文件
├── images/                       # 图标文件
├── popup/                        # 弹窗界面
│   ├── popup.html               # HTML结构
│   ├── popup.css                # 样式
│   └── popup.js                 # 交互逻辑
├── content/                     # 内容脚本
│   ├── content.js               # 页面交互
│   └── content.css              # 区域选择样式
└── background/                  # 后台脚本
    ├── background.js            # 核心逻辑
    └── utils/                   # 工具模块
        ├── image-hash.js        # 图像哈希算法
        ├── crop-helper.js       # 图像裁剪
        └── gemini-api.js        # Gemini API集成
```

## 配置参数

### 监控设置
- `CHECK_INTERVAL`: 1500ms (检查间隔)
- `CHANGE_THRESHOLD`: 3 (变化敏感度)
- `IMG_FORMAT`: 'webp' (图像格式)
- `IMG_QUALITY`: 80% (图像质量)

### Gemini API设置
- `MODEL`: 'gemini-1.5-flash'
- `MAX_RETRIES`: 2 (最大重试次数)
- `TIMEOUT`: 30000ms (请求超时)

## 错误处理

扩展包含完整的错误处理机制：
- API密钥验证
- 网络请求重试
- 回退到基础通知模式
- 详细的日志记录

## 隐私说明

- 所有图像处理都在本地完成
- 仅在需要AI分析时向Gemini API发送图像数据
- API密钥本地存储，不会上传到其他服务器
- 不收集任何用户个人信息

## 技术特性

- **Chrome Manifest V3** 兼容
- **ES6模块** 支持
- **Service Worker** 保活机制
- **响应式UI** 设计
- **完整错误处理** 机制

## 开发和测试

项目包含完整的测试功能，可以通过浏览器开发者工具查看详细日志和调试信息。

## 许可证

本项目仅供学习和研究使用。