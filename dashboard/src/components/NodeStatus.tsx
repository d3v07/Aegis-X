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
    // Mock fetching node status
    const mockNodes: EdgeNode[] = [
      { id: 'edge-facility-01', status: 'online', lastSeen: new Date().toISOString(), latency: 45 },
      { id: 'edge-facility-02', status: 'online', lastSeen: new Date().toISOString(), latency: 52 },
      { id: 'edge-port-north', status: 'offline', lastSeen: new Date(Date.now() - 3600000).toISOString(), latency: 0 },
    ];
    setNodes(mockNodes);
  }, []);

  return (
    <div className="node-status-container">
      <table className="status-table">
        <thead>
          <tr>
            <th>Node ID</th>
            <th>Status</th>
            <th>Last Seen</th>
            <th>Latency</th>
          </tr>
        </thead>
        <tbody>
          {nodes.map(node => (
            <tr key={node.id}>
              <td>{node.id}</td>
              <td>
                <span className={`status-pill ${node.status}`}>
                  {node.status.toUpperCase()}
                </span>
              </td>
              <td>{new Date(node.lastSeen).toLocaleTimeString()}</td>
              <td>{node.latency}ms</td>
            </tr>
          ))}
        </tbody>
      </table>

      <style jsx>{`
        .node-status-container {
          width: 100%;
          overflow-x: auto;
        }
        .status-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85rem;
        }
        th, td {
          text-align: left;
          padding: 0.75rem;
          border-bottom: 1px solid #333;
        }
        .status-pill {
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 0.75rem;
          font-weight: bold;
        }
        .online { background: var(--success); color: white; }
        .offline { background: var(--danger); color: white; }
      `}</style>
    </div>
  );
};
