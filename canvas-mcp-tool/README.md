# Canvas MCP Tool

一个强大的 MCP (Model Context Protocol) 服务器，用于使用 AI 生成 Obsidian Canvas 可视化图表。

## 🌟 主要功能

- **智能内容解析**: 从文本内容自动提取关键概念和关系
- **多种布局算法**: 支持力导向、层次化、环形三种布局
- **AI 驱动**: 智能概念提取和关系映射
- **中文支持**: 完全支持中文内容处理
- **实时优化**: 可以优化现有 Canvas 的布局

## 📦 安装

1. 安装 Python 3.8 或更高版本
2. 创建虚拟环境：
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```
3. 安装依赖：
   ```bash
   pip install -r requirements.txt
   ```

## 🚀 使用方法

### 启动服务器
```bash
python main.py
```

### Claude Desktop 配置
在 Claude Desktop 配置中添加：
```json
{
  "mcpServers": {
    "canvas-generator": {
      "command": "/Users/linchenglie/电商比赛/canvas-mcp-tool/venv/bin/python",
      "args": ["/Users/linchenglie/电商比赛/canvas-mcp-tool/main.py"]
    }
  }
}
```

## 🛠️ 可用工具

### generate_canvas
从文本内容生成 Obsidian Canvas
```
参数:
- content: 要转换的文本内容
- layout_type: 布局类型 (force/hierarchical/circular)
```

### optimize_layout  
优化现有 Canvas 的节点布局
```
参数:
- canvas_json: 现有的 Canvas JSON
- algorithm: 优化算法 (force/hierarchical/circular)
```

### create_concept_map
基于主题和概念创建概念图谱
```
参数:
- topic: 主题名称
- concepts: 概念列表
- relationships: 关系定义 (可选)
```

### validate_canvas_json
验证 Canvas JSON 格式是否正确
```
参数:
- canvas_json: 要验证的 JSON 字符串
```

## 💡 使用示例

### 生成流程图
```
请生成一个关于软件开发生命周期的Canvas，包括需求分析、设计、开发、测试、部署等阶段。
```

### 创建概念图
```
创建一个关于机器学习的概念图，包含监督学习、无监督学习、强化学习等主要概念。
```

### 优化布局
```
请使用层次化布局优化这个Canvas，让节点从上到下排列。
```

## 📁 项目结构

```
canvas-mcp-tool/
├── main.py                    # MCP 服务器入口
├── canvas_generator.py        # 核心 Canvas 生成逻辑
├── requirements.txt          # 依赖包列表
├── claude_config.md          # Claude Desktop 配置指南
├── example_project_management.canvas    # 项目管理流程示例
├── example_microservice_architecture.canvas  # 微服务架构示例
├── venv/                     # 虚拟环境
└── README.md                 # 项目说明
```

## 🎯 支持的布局算法

### 力导向布局 (force)
- 模拟物理力学系统
- 节点间有吸引力和排斥力
- 适合复杂网络关系

### 层次化布局 (hierarchical)  
- 自上而下的组织结构
- 适合流程图和组织架构
- 清晰的层级关系

### 环形布局 (circular)
- 节点沿圆形排列
- 适合循环流程和周期性关系
- 视觉效果均衡

## 🔧 技术特性

- **智能提取**: 从 Markdown 标题和段落提取概念
- **关系识别**: 基于内容顺序建立逻辑连接
- **错误处理**: 完善的异常处理和错误提示
- **性能优化**: 快速生成，低内存占用
- **标准格式**: 生成标准 Obsidian Canvas JSON 格式

## 📄 输出格式

生成的 Canvas 文件可以直接在 Obsidian 中使用：
- 自动节点定位和着色
- 清晰的连接关系
- 支持缩放和编辑
- 保持 Markdown 格式

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进这个工具！

## 📄 许可证

MIT License