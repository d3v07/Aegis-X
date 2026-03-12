import React from 'react';
import { LiveStream } from '../components/LiveStream';
import { VoiceInterface } from '../components/VoiceInterface';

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
      </main>
      
      <footer className="footer">
        <p>&copy; 2026 Aegis-X Industrial Safety</p>
      </footer>
    </div>
  );
}
