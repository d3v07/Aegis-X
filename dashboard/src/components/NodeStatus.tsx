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
      { id: 'Node-East-01', status: 'Online', lastSeen: new Date().toISOString(), latency: 12 },
      { id: 'Node-West-04', status: 'Online', lastSeen: new Date().toISOString(), latency: 15 },
      { id: 'Node-South-99', status: 'Offline', lastSeen: new Date(Date.now() - 3600000).toISOString(), latency: 0 },
    ];
    setNodes(mockNodes);
  }, []);

  return (
    <div className="node-status">
      <table className="data-table">
        <thead>
          <tr>
            <th>Node Identifier</th>
            <th>Status</th>
            <th>Last Ping</th>
            <th>Latency</th>
          </tr>
        </thead>
        <tbody>
          {nodes.map(node => (
            <tr key={node.id}>
              <td style={{ fontWeight: 500 }}>{node.id}</td>
              <td>
                <span className={`badge ${node.status === 'Online' ? 'success' : 'danger'}`}>
                  {node.status}
                </span>
              </td>
              <td>{new Date(node.lastSeen).toLocaleTimeString()}</td>
              <td>{node.status === 'Online' ? `${node.latency}ms` : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <style jsx>{`
        .node-status {
          width: 100%;
        }
        .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85rem;
        }
        th {
          text-align: left;
          color: #5e6c84;
          background-color: #fafbfc;
          padding: 8px 12px;
          border-bottom: 2px solid var(--border-color);
          font-weight: 600;
        }
        td {
          padding: 10px 12px;
          border-bottom: 1px solid var(--border-color);
          color: #172b4d;
        }
        tr:last-child td {
          border-bottom: none;
        }
        tr:hover {
          background-color: #f4f5f7;
        }
      `}</style>
    </div>
  );
};