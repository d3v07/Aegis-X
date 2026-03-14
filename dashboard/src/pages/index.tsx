import React, { useState, useEffect } from 'react';
import { LiveStream } from '../components/LiveStream';
import { VoiceInterface } from '../components/VoiceInterface';
import { GraphVisualizer } from '../components/GraphVisualizer';
import { NodeStatus } from '../components/NodeStatus';

export default function Dashboard() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => setTime(new Date().toLocaleString());
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Aegis-X Industrial Safety Management</h1>
        </div>
        <div className="status-indicator">
          <div className="status-dot"></div>
          System Online
        </div>
      </header>
      
      <main className="main-content">
        <section className="panel vision-section">
          <div className="panel-header">
            <span>Live Vision Feed</span>
            <span className="badge neutral">Camera 01: Sorting Line A</span>
          </div>
          <div className="panel-content" style={{ padding: 0 }}>
            <LiveStream />
          </div>
        </section>
        
        <section className="panel">
          <div className="panel-header">
            <span>Voice Dispatch Console</span>
            <span className="badge success">Active</span>
          </div>
          <div className="panel-content">
            <VoiceInterface />
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <span>Active Safety Workflow</span>
          </div>
          <div className="panel-content">
            <GraphVisualizer />
          </div>
        </section>
      </main>

      <section className="panel" style={{ margin: '0 1.5rem 1.5rem 1.5rem', height: 'auto', minHeight: '160px' }}>
        <div className="panel-header">
          <span>Edge Node Telemetry</span>
        </div>
        <div className="panel-content" style={{ padding: 0 }}>
          <NodeStatus />
        </div>
      </section>
      
      <footer className="footer">
        <div>&copy; 2026 Aegis-X Inc. All Rights Reserved.</div>
        <div>{time}</div>
      </footer>
    </div>
  );
}
