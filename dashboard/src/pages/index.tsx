import React from 'react';
import { LiveStream } from '../components/LiveStream';
import { VoiceInterface } from '../components/VoiceInterface';
import { GraphVisualizer } from '../components/GraphVisualizer';
import { NodeStatus } from '../components/NodeStatus';

export default function Dashboard() {
  return (
    <div className="container">
      <header className="header">
        <h1>Aegis-X Supervisor Dashboard</h1>
        <div className="status-indicator">System Online</div>
      </header>
      
      <main className="main-content">
        <section className="vision-section">
          <h2>Live Safety Monitoring</h2>
          <LiveStream />
        </section>
        
        <section className="voice-section">
          <h2>Voice Dispatcher</h2>
          <VoiceInterface />
        </section>

        <section className="node-section">
          <h2>Edge Node Management</h2>
          <NodeStatus />
        </section>

        <section className="graph-section">
          <h2>Knowledge Graph: Procedural Memory</h2>
          <GraphVisualizer />
        </section>
      </main>
      
      <footer className="footer">
        <p>&copy; 2026 Aegis-X Industrial Safety</p>
      </footer>

      <style jsx>{`
        .node-section {
          background: var(--panel-bg);
          padding: 1.5rem;
          border-radius: 8px;
          border: 1px solid #333;
          margin-top: 2rem;
        }
        .graph-section {
          background: var(--panel-bg);
          padding: 1.5rem;
          border-radius: 8px;
          border: 1px solid #333;
          margin-top: 2rem;
        }
      `}</style>
    </div>
  );
}
