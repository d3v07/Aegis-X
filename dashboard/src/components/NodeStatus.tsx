import React, { useState, useEffect } from 'react';

interface EdgeNode {
  id: string;
  status: string;
  lastSeen: string;
  latency: number;
}

export const NodeStatus: React.FC = () => {
  const [nodes, setNodes] = useState<EdgeNode[]>([]);

  useEffect(() => {
    const mockNodes: EdgeNode[] = [
      { id: 'NODE_ALPHA_01', status: 'ONL', lastSeen: new Date().toISOString(), latency: 12 },
      { id: 'NODE_BRAVO_04', status: 'ONL', lastSeen: new Date().toISOString(), latency: 15 },
      { id: 'NODE_OMEGA_99', status: 'ERR', lastSeen: new Date(Date.now() - 3600000).toISOString(), latency: 0 },
    ];
    setNodes(mockNodes);
  }, []);

  return (
    <div className="node-status">
      <table className="term-table">
        <thead>
          <tr>
            <th>NODE_ID</th>
            <th>STATUS</th>
            <th>LAST_PING</th>
            <th>LATENCY</th>
          </tr>
        </thead>
        <tbody>
          {nodes.map(node => (
            <tr key={node.id} className={node.status === 'ERR' ? 'error-row' : ''}>
              <td>{node.id}</td>
              <td>[{node.status}]</td>
              <td>{new Date(node.lastSeen).toISOString().split('T')[1].replace('Z', '')}</td>
              <td>{node.latency}ms</td>
            </tr>
          ))}
        </tbody>
      </table>

      <style jsx>{`
        .node-status {
          width: 100%;
        }
        .term-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.75rem;
        }
        th {
          text-align: left;
          color: var(--term-dim);
          border-bottom: 1px dashed var(--term-dim);
          padding-bottom: 4px;
        }
        td {
          padding: 4px 0;
        }
        .error-row {
          color: var(--term-err);
          animation: blink 2s infinite;
        }
      `}</style>
    </div>
  );
};