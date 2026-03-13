import React from 'react';

interface Node {
  id: string;
  label: string;
  x: number;
  y: number;
}

interface Edge {
  from: string;
  to: string;
}

export const GraphVisualizer: React.FC = () => {
  // Mock data for hazardous waste sorting workflow
  const nodes: Node[] = [
    { id: '1', label: 'Identify', x: 50, y: 150 },
    { id: '2', label: 'Check Compatibility', x: 250, y: 150 },
    { id: '3', label: 'Select Container', x: 450, y: 150 },
  ];

  const edges: Edge[] = [
    { from: '1', to: '2' },
    { from: '2', to: '3' },
  ];

  return (
    <div className="graph-container">
      <svg width="500" height="300" viewBox="0 0 500 300">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#888" />
          </marker>
        </defs>
        
        {edges.map((edge, i) => {
          const from = nodes.find(n => n.id === edge.from)!;
          const to = nodes.find(n => n.id === edge.to)!;
          return (
            <line 
              key={i} 
              x1={from.x + 40} y1={from.y} 
              x2={to.x - 10} y2={to.y} 
              stroke="#888" 
              strokeWidth="2" 
              markerEnd="url(#arrowhead)" 
            />
          );
        })}

        {nodes.map(node => (
          <g key={node.id}>
            <circle cx={node.x} cy={node.y} r="40" fill="var(--panel-bg)" stroke="var(--accent)" strokeWidth="2" />
            <text 
              x={node.x} y={node.y} 
              textAnchor="middle" 
              dy=".3em" 
              fill="white" 
              fontSize="10"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>

      <style jsx>{`
        .graph-container {
          width: 100%;
          height: 100%;
          background: #000;
          border-radius: 4px;
          display: flex;
          justify-content: center;
          align-items: center;
          overflow: auto;
        }
        svg {
          max-width: 100%;
          height: auto;
        }
      `}</style>
    </div>
  );
};
