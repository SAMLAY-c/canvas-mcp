from fastmcp import FastMCP
from canvas_generator import CanvasGenerator, CanvasOptimizer
import json

# Create MCP server instance
mcp = FastMCP("Canvas Generator")

# Initialize generators
canvas_generator = CanvasGenerator()
canvas_optimizer = CanvasOptimizer()


@mcp.tool()
def generate_canvas(
    content: str, 
    layout_type: str = "force"
) -> str:
    """
    根据输入内容自动生成Obsidian Canvas JSON结构
    
    参数:
        content: 要转换为Canvas的文本内容
        layout_type: 布局算法类型 
            - force: 力导向布局 (默认)
            - hierarchical: 层次化布局
            - circular: 环形布局
    
    返回:
        Canvas JSON字符串，可直接导入Obsidian使用
    """
    try:
        if not content.strip():
            return "错误：内容不能为空"
        
        if layout_type not in ["force", "hierarchical", "circular"]:
            return "错误：不支持的布局类型，请使用 force、hierarchical 或 circular"
        
        result = canvas_generator.generate_from_content(content, layout_type)
        return result
        
    except Exception as e:
        return f"生成Canvas时发生错误: {str(e)}"


@mcp.tool()
def optimize_layout(
    canvas_json: str, 
    algorithm: str = "force"
) -> str:
    """
    优化现有Canvas的节点布局
    
    参数:
        canvas_json: 现有的Canvas JSON字符串
        algorithm: 布局优化算法
            - force: 力导向布局 (默认)
            - hierarchical: 层次化布局  
            - circular: 环形布局
    
    返回:
        优化后的Canvas JSON字符串
    """
    try:
        if not canvas_json.strip():
            return "错误：Canvas JSON不能为空"
        
        if algorithm not in ["force", "hierarchical", "circular"]:
            return "错误：不支持的算法类型，请使用 force、hierarchical 或 circular"
        
        result = canvas_optimizer.optimize_layout(canvas_json, algorithm)
        return result
        
    except Exception as e:
        return f"优化布局时发生错误: {str(e)}"


@mcp.tool()
def create_concept_map(
    topic: str,
    concepts: list[str],
    relationships: list[dict] = None
) -> str:
    """
    创建概念图谱Canvas
    
    参数:
        topic: 主题名称
        concepts: 概念列表
        relationships: 关系列表，格式为 [{"from": 概念索引, "to": 概念索引, "type": "关系类型"}]
    
    返回:
        概念图谱Canvas JSON字符串
    """
    try:
        if not topic.strip():
            return "错误：主题不能为空"
        
        if not concepts:
            return "错误：概念列表不能为空"
        
        # Create content from concepts
        content = f"# {topic}\n\n"
        for i, concept in enumerate(concepts):
            content += f"## {concept}\n"
        
        # If relationships provided, add them to content
        if relationships:
            content += "\n## 关系\n"
            for rel in relationships:
                if rel["from"] < len(concepts) and rel["to"] < len(concepts):
                    content += f"- {concepts[rel['from']]} -> {concepts[rel['to']]} ({rel.get('type', '相关')})\n"
        
        # Generate canvas with force layout
        result = canvas_generator.generate_from_content(content, "force")
        return result
        
    except Exception as e:
        return f"创建概念图谱时发生错误: {str(e)}"


@mcp.tool()
def validate_canvas_json(canvas_json: str) -> str:
    """
    验证Canvas JSON格式是否正确
    
    参数:
        canvas_json: 要验证的Canvas JSON字符串
    
    返回:
        验证结果信息
    """
    try:
        if not canvas_json.strip():
            return "错误：Canvas JSON不能为空"
        
        # Parse JSON
        canvas_dict = json.loads(canvas_json)
        
        # Validate required fields
        if "nodes" not in canvas_dict:
            return "错误：缺少nodes字段"
        
        if "edges" not in canvas_dict:
            return "错误：缺少edges字段"
        
        # Validate nodes
        for i, node in enumerate(canvas_dict["nodes"]):
            required_fields = ["id", "type", "x", "y", "width", "height", "text"]
            for field in required_fields:
                if field not in node:
                    return f"错误：节点{i}缺少{field}字段"
        
        # Validate edges
        for i, edge in enumerate(canvas_dict["edges"]):
            required_fields = ["id", "fromNode", "toNode", "fromSide", "toSide"]
            for field in required_fields:
                if field not in edge:
                    return f"错误：边{i}缺少{field}字段"
        
        # Check if references exist
        node_ids = {node["id"] for node in canvas_dict["nodes"]}
        for edge in canvas_dict["edges"]:
            if edge["fromNode"] not in node_ids:
                return f"错误：边{i}引用的起始节点{edge['fromNode']}不存在"
            if edge["toNode"] not in node_ids:
                return f"错误：边{i}引用的目标节点{edge['toNode']}不存在"
        
        return "Canvas JSON格式验证通过 ✓"
        
    except json.JSONDecodeError as e:
        return f"错误：JSON格式不正确 - {str(e)}"
    except Exception as e:
        return f"验证时发生错误: {str(e)}"


if __name__ == "__main__":
    # Run the MCP server
    mcp.run()