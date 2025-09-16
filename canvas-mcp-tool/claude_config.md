# Claude Desktop Configuration

To use the Canvas MCP Tool with Claude Desktop, add the following configuration to your Claude Desktop settings:

## macOS Configuration

1. Open Claude Desktop
2. Go to Settings → Developers
3. Add the following MCP server configuration:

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

## Windows Configuration

```json
{
  "mcpServers": {
    "canvas-generator": {
      "command": "python",
      "args": ["C:\\path\\to\\canvas-mcp-tool\\main.py"]
    }
  }
}
```

## Linux Configuration

```json
{
  "mcpServers": {
    "canvas-generator": {
      "command": "python3",
      "args": ["/path/to/canvas-mcp-tool/main.py"]
    }
  }
}
```

## Usage Examples

After configuring, you can use the following commands in Claude Desktop:

### Generate Canvas from Content
```
Please generate an Obsidian Canvas from the following content:

人工智能的发展包括机器学习、深度学习、自然语言处理和计算机视觉等主要领域。机器学习是AI的基础，通过数据训练模型。深度学习使用神经网络处理复杂模式。自然语言处理让机器理解人类语言。计算机视觉使机器能够识别和理解图像。
```

### Optimize Canvas Layout
```
Please optimize this Canvas using force-directed layout:
[paste your Canvas JSON here]
```

### Create Concept Map
```
Create a concept map with:
- Topic: Software Development
- Concepts: Requirements, Design, Development, Testing, Deployment
- Relationships: sequential flow between concepts
```

## Troubleshooting

If the MCP server doesn't connect:

1. Check that Python path is correct
2. Verify the virtual environment is activated
3. Ensure all dependencies are installed
4. Check Claude Desktop logs for errors