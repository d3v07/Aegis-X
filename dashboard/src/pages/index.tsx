import React, { useState, useEffect } from 'react';
import { LiveStream } from '../components/LiveStream';
import { VoiceInterface } from '../components/VoiceInterface';
import { GraphVisualizer } from '../components/GraphVisualizer';
import { NodeStatus } from '../components/NodeStatus';

export default function Dashboard() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => setTime(new Date().toISOString());
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>AEGIS-X [ROOT]</h1>
          <div style={{ fontSize: '0.7rem', color: 'var(--term-dim)', marginTop: '4px' }}>
            LOCAL_AI: ONLINE // OLLAMA: ACTIVE // NET: SECURE
          </div>
        </div>
        <div className="status-indicator">SYS_OPT_NOMINAL</div>
      </header>
      
      <main className="main-content">
        <section className="panel vision-section">
          <div className="panel-title">STREAM_01: VISION_EDGE</div>
          <div className="panel-content">
            <LiveStream />
          </div>
        </section>
        
        <section className="panel">
          <div className="panel-title">COMM_LINK: VOICE_OPS</div>
          <div className="panel-content">
            <VoiceInterface />
          </div>
        </section>

        <section className="panel">
          <div className="panel-title">MEM_SYS: NEO4J_GRAPH</div>
          <div className="panel-content">
            <GraphVisualizer />
          </div>
        </section>
      </main>

      {/* Node Status takes full width at bottom if we want, or keep it in a modal/drawer. Let's add it below main-content */}
      <section className="panel" style={{ marginTop: '1rem', height: '150px' }}>
        <div className="panel-title">SYS_MONITOR: NODE_FLEET</div>
        <div className="panel-content" style={{ overflowY: 'auto' }}>
          <NodeStatus />
        </div>
      </section>
      
      <footer className="footer">
        <div>(C) 2026 AEGIS-X INDUSTRIAL SAFETY PROTOCOL</div>
        <div>{time}</div>
      </footer>
    </div>
  );
}
