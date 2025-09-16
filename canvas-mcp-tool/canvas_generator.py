import json
import uuid
import re
import math
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass


@dataclass
class Node:
    id: str
    type: str
    x: float
    y: float
    width: float
    height: float
    text: str
    color: str


@dataclass
class Edge:
    id: str
    fromNode: str
    toNode: str
    fromSide: str
    toSide: str
    color: str
    label: Optional[str] = None


@dataclass
class Canvas:
    nodes: List[Node]
    edges: List[Edge]


class CanvasGenerator:
    """Generate Obsidian Canvas JSON structures from text content"""
    
    def __init__(self):
        self.colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#74B9FF", "#A29BFE"]
    
    def generate_from_content(self, content: str, layout_type: str = "force") -> str:
        """Generate Canvas JSON from text content"""
        
        # Extract concepts from content
        concepts = self._extract_concepts(content)
        
        # Identify relationships between concepts
        relationships = self._identify_relationships(concepts, content)
        
        # Generate nodes
        nodes = self._create_nodes(concepts)
        
        # Generate edges
        edges = self._create_edges(relationships, nodes)
        
        # Apply layout algorithm
        nodes = self._apply_layout(nodes, edges, layout_type)
        
        # Create Canvas object
        canvas = Canvas(nodes=nodes, edges=edges)
        
        # Convert to JSON
        return self._canvas_to_json(canvas)
    
    def _extract_concepts(self, content: str) -> List[str]:
        """Extract key concepts from content"""
        concepts = []
        
        # Extract headings (allow leading whitespace)
        headings = re.findall(r'^\s*#+\s+(.+)$', content, re.MULTILINE)
        concepts.extend(headings)
        
        # Extract key sentences
        sentences = re.split(r'[。！？.!?]', content)
        for sentence in sentences:
            sentence = sentence.strip()
            if len(sentence) > 10 and len(sentence) < 100:
                # Check if it contains important keywords
                if any(keyword in sentence for keyword in ['是', '的', '有', '将', '在', '包含', '包括']):
                    concepts.append(sentence)
        
        # Remove duplicates and limit
        concepts = list(dict.fromkeys(concepts))
        return concepts[:12]  # Limit to 12 nodes max
    
    def _identify_relationships(self, concepts: List[str], content: str) -> List[Dict]:
        """Identify relationships between concepts"""
        relationships = []
        
        # Add sequential relationships for headings
        for i in range(len(concepts) - 1):
            # Check if concepts appear in order in content
            pos1 = content.find(concepts[i])
            pos2 = content.find(concepts[i + 1])
            if pos1 != -1 and pos2 != -1 and pos1 < pos2:
                relationships.append({
                    "from": i,
                    "to": i + 1,
                    "type": "sequence"
                })
        
        return relationships
    
    def _create_nodes(self, concepts: List[str]) -> List[Node]:
        """Create nodes from concepts"""
        nodes = []
        for i, concept in enumerate(concepts):
            node = Node(
                id=str(uuid.uuid4()),
                type="text",
                x=0,  # Will be set by layout algorithm
                y=0,
                width=250,
                height=100,
                text=concept,
                color=self.colors[i % len(self.colors)]
            )
            nodes.append(node)
        return nodes
    
    def _create_edges(self, relationships: List[Dict], nodes: List[Node]) -> List[Edge]:
        """Create edges from relationships"""
        edges = []
        for rel in relationships:
            if rel["from"] < len(nodes) and rel["to"] < len(nodes):
                edge = Edge(
                    id=str(uuid.uuid4()),
                    fromNode=nodes[rel["from"]].id,
                    toNode=nodes[rel["to"]].id,
                    fromSide="right",
                    toSide="left",
                    color="1",
                    label=rel.get("type", "")
                )
                edges.append(edge)
        return edges
    
    def _apply_layout(self, nodes: List[Node], edges: List[Edge], layout_type: str) -> List[Node]:
        """Apply layout algorithm to nodes"""
        if layout_type == "force":
            return self._force_directed_layout(nodes, edges)
        elif layout_type == "hierarchical":
            return self._hierarchical_layout(nodes, edges)
        elif layout_type == "circular":
            return self._circular_layout(nodes, edges)
        else:
            return self._force_directed_layout(nodes, edges)
    
    def _force_directed_layout(self, nodes: List[Node], edges: List[Edge]) -> List[Node]:
        """Force-directed layout algorithm"""
        REPULSION = 8000
        ATTRACTION = 0.01
        DAMPING = 0.8
        ITERATIONS = 50
        
        # Initialize positions in a circle
        for i, node in enumerate(nodes):
            angle = 2 * math.pi * i / len(nodes)
            radius = 150
            node.x = 400 + radius * math.cos(angle)
            node.y = 300 + radius * math.sin(angle)
        
        # Force simulation
        for iteration in range(ITERATIONS):
            forces = [(0, 0) for _ in nodes]
            
            # Repulsion between all nodes
            for i in range(len(nodes)):
                for j in range(i + 1, len(nodes)):
                    dx = nodes[i].x - nodes[j].x
                    dy = nodes[i].y - nodes[j].y
                    distance = math.sqrt(dx*dx + dy*dy) + 0.1
                    
                    force = REPULSION / (distance * distance)
                    fx = (dx / distance) * force
                    fy = (dy / distance) * force
                    
                    forces[i] = (forces[i][0] + fx, forces[i][1] + fy)
                    forces[j] = (forces[j][0] - fx, forces[j][1] - fy)
            
            # Attraction along edges
            for edge in edges:
                from_node = next(n for n in nodes if n.id == edge.fromNode)
                to_node = next(n for n in nodes if n.id == edge.toNode)
                
                dx = from_node.x - to_node.x
                dy = from_node.y - to_node.y
                distance = math.sqrt(dx*dx + dy*dy) + 0.1
                
                force = distance * ATTRACTION
                fx = (dx / distance) * force
                fy = (dy / distance) * force
                
                from_idx = nodes.index(from_node)
                to_idx = nodes.index(to_node)
                
                forces[from_idx] = (forces[from_idx][0] - fx, forces[from_idx][1] - fy)
                forces[to_idx] = (forces[to_idx][0] + fx, forces[to_idx][1] + fy)
            
            # Update positions
            for i, node in enumerate(nodes):
                node.x += forces[i][0] * DAMPING
                node.y += forces[i][1] * DAMPING
                
                # Keep within bounds
                node.x = max(100, min(700, node.x))
                node.y = max(100, min(500, node.y))
        
        return nodes
    
    def _hierarchical_layout(self, nodes: List[Node], edges: List[Edge]) -> List[Node]:
        """Hierarchical layout algorithm"""
        if not nodes:
            return nodes
        
        # Simple top-to-bottom layout
        levels = {}
        visited = set()
        
        def assign_level(node_idx, level):
            if node_idx in visited:
                return
            visited.add(node_idx)
            
            if level not in levels:
                levels[level] = []
            levels[level].append(node_idx)
            
            # Find connected nodes
            for edge in edges:
                if edge.fromNode == nodes[node_idx].id:
                    to_idx = next(i for i, n in enumerate(nodes) if n.id == edge.toNode)
                    assign_level(to_idx, level + 1)
        
        # Start from nodes with no incoming edges
        for i, node in enumerate(nodes):
            if not any(edge.toNode == node.id for edge in edges):
                assign_level(i, 0)
        
        # Add remaining nodes
        for i, node in enumerate(nodes):
            if i not in visited:
                assign_level(i, max(levels.keys()) + 1 if levels else 0)
        
        # Position nodes
        for level, node_indices in levels.items():
            y = 100 + level * 120
            for i, node_idx in enumerate(node_indices):
                x = 150 + i * 300
                nodes[node_idx].x = x
                nodes[node_idx].y = y
        
        return nodes
    
    def _circular_layout(self, nodes: List[Node], edges: List[Edge]) -> List[Node]:
        """Circular layout algorithm"""
        if not nodes:
            return nodes
        
        center_x, center_y = 400, 300
        radius = min(200, 1000 / len(nodes))
        
        for i, node in enumerate(nodes):
            angle = 2 * math.pi * i / len(nodes)
            node.x = center_x + radius * math.cos(angle)
            node.y = center_y + radius * math.sin(angle)
        
        return nodes
    
    def _canvas_to_json(self, canvas: Canvas) -> str:
        """Convert Canvas object to JSON string"""
        canvas_dict = {
            "nodes": [
                {
                    "id": node.id,
                    "type": node.type,
                    "x": node.x,
                    "y": node.y,
                    "width": node.width,
                    "height": node.height,
                    "text": node.text,
                    "color": node.color
                }
                for node in canvas.nodes
            ],
            "edges": [
                {
                    "id": edge.id,
                    "fromNode": edge.fromNode,
                    "toNode": edge.toNode,
                    "fromSide": edge.fromSide,
                    "toSide": edge.toSide,
                    "color": edge.color,
                    "label": edge.label
                }
                for edge in canvas.edges
            ]
        }
        
        return json.dumps(canvas_dict, indent=2, ensure_ascii=False)


class CanvasOptimizer:
    """Optimize existing Canvas layouts"""
    
    def optimize_layout(self, canvas_json: str, algorithm: str = "force") -> str:
        """Optimize layout of existing Canvas"""
        try:
            canvas_dict = json.loads(canvas_json)
            
            # Convert to our data structures
            nodes = []
            for node_data in canvas_dict.get("nodes", []):
                node = Node(
                    id=node_data["id"],
                    type=node_data["type"],
                    x=node_data["x"],
                    y=node_data["y"],
                    width=node_data["width"],
                    height=node_data["height"],
                    text=node_data["text"],
                    color=node_data["color"]
                )
                nodes.append(node)
            
            edges = []
            for edge_data in canvas_dict.get("edges", []):
                edge = Edge(
                    id=edge_data["id"],
                    fromNode=edge_data["fromNode"],
                    toNode=edge_data["toNode"],
                    fromSide=edge_data["fromSide"],
                    toSide=edge_data["toSide"],
                    color=edge_data["color"],
                    label=edge_data.get("label")
                )
                edges.append(edge)
            
            # Apply optimization
            generator = CanvasGenerator()
            optimized_nodes = generator._apply_layout(nodes, edges, algorithm)
            
            # Convert back to JSON
            optimized_canvas = Canvas(nodes=optimized_nodes, edges=edges)
            return generator._canvas_to_json(optimized_canvas)
            
        except json.JSONDecodeError:
            return "Error: Invalid JSON format"
        except Exception as e:
            return f"Error optimizing canvas: {str(e)}"