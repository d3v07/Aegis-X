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
    { id: 'ROOT', label: 'PROC_START', x: 50, y: 150 },
    { id: '1', label: 'ID_MAT', x: 200, y: 50 },
    { id: '2', label: 'CHK_COMPAT', x: 350, y: 50 },
    { id: '3', label: 'SEL_BIN', x: 500, y: 150 },
    { id: 'ERR', label: 'HALT_LOTO', x: 200, y: 250 },
  ];

  const edges: Edge[] = [
    { from: 'ROOT', to: '1' },
    { from: '1', to: '2' },
    { from: '2', to: '3' },
    { from: 'ROOT', to: 'ERR' },
  ];

  return (
    <div className="graph-container">
      <svg width="100%" height="300" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet">
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--term-dim)" />
          </marker>
          <marker id="arrowhead-active" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--term-fg)" />
          </marker>
          <marker id="arrowhead-err" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--term-err)" />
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
              stroke={isErr ? 'var(--term-err)' : isActive ? 'var(--term-fg)' : 'var(--term-dim)'} 
              strokeWidth={isActive || isErr ? "2" : "1"} 
              strokeDasharray={isErr ? "4,4" : "none"}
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
                x={node.x - 45} 
                y={node.y - 15} 
                width="90" 
                height="30" 
                fill={isErr ? 'rgba(255, 0, 51, 0.2)' : isRoot ? 'rgba(51, 255, 0, 0.2)' : 'var(--term-bg)'} 
                stroke={isErr ? 'var(--term-err)' : 'var(--term-fg)'} 
                strokeWidth="1" 
              />
              <text 
                x={node.x} y={node.y} 
                textAnchor="middle" 
                dy=".3em" 
                fill={isErr ? 'var(--term-err)' : 'var(--term-fg)'} 
                fontSize="10"
                fontFamily="inherit"
                fontWeight="bold"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <style jsx>{`
        .graph-container {
          width: 100%;
          height: 100%;
          background: #000;
          display: flex;
          justify-content: center;
          align-items: center;
          border: 1px solid var(--term-dim);
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};