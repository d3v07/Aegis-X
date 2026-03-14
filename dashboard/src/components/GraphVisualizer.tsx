import React, { useState, useEffect } from 'react';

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
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setOffset(Date.now() / 500);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const nodes: Node[] = [
    { id: 'ROOT', label: 'Start Protocol', x: 80, y: 150 },
    { id: '1', label: 'Identify Material', x: 250, y: 50 },
    { id: '2', label: 'Check Compatibility', x: 450, y: 50 },
    { id: '3', label: 'Select Container', x: 650, y: 150 },
    { id: 'ERR', label: 'Halt & LOTO', x: 250, y: 250 },
  ];

  const edges: Edge[] = [
    { from: 'ROOT', to: '1' },
    { from: '1', to: '2' },
    { from: '2', to: '3' },
    { from: 'ROOT', to: 'ERR' },
  ];

  return (
    <div className="graph-container">
      <svg width="100%" height="300" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid meet">
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#c1c7d0" />
          </marker>
          <marker id="arrowhead-active" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--primary-color)" />
          </marker>
          <marker id="arrowhead-err" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--danger-color)" />
          </marker>
        </defs>
        
        {edges.map((edge, i) => {
          const from = nodes.find(n => n.id === edge.from)!;
          const to = nodes.find(n => n.id === edge.to)!;
          const isErr = to.id === 'ERR';
          const isActive = !isErr && (i === Math.floor(offset % 3));
          
          return (
            <line 
              key={i} 
              x1={from.x} y1={from.y} 
              x2={to.x} y2={to.y} 
              stroke={isErr ? 'var(--danger-color)' : isActive ? 'var(--primary-color)' : '#c1c7d0'} 
              strokeWidth={isActive || isErr ? "2.5" : "1.5"} 
              strokeDasharray={isErr ? "6,4" : "none"}
              markerEnd={`url(#arrowhead${isErr ? '-err' : isActive ? '-active' : ''})`} 
            />
          );
        })}

        {nodes.map(node => {
          const isErr = node.id === 'ERR';
          const isRoot = node.id === 'ROOT';
          return (
            <g key={node.id}>
              <rect 
                x={node.x - 70} 
                y={node.y - 20} 
                width="140" 
                height="40" 
                rx="20"
                fill={isErr ? '#ffebe6' : isRoot ? '#e3fcef' : '#ffffff'} 
                stroke={isErr ? 'var(--danger-color)' : isRoot ? 'var(--success-color)' : 'var(--border-color)'} 
                strokeWidth="2" 
                filter="url(#shadow)"
              />
              <text 
                x={node.x} y={node.y} 
                textAnchor="middle" 
                dy=".35em" 
                fill={isErr ? 'var(--danger-color)' : isRoot ? 'var(--success-color)' : 'var(--text-color)'} 
                fontSize="12"
                fontFamily="inherit"
                fontWeight="600"
              >
                {node.label}
              </text>
            </g>
          );
        })}
        
        <defs>
          <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.05" />
          </filter>
        </defs>
      </svg>

      <style jsx>{`
        .graph-container {
          width: 100%;
          height: 100%;
          background: #fafbfc;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
};