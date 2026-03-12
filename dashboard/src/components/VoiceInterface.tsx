import React, { useState, useEffect, useRef } from 'react';
import { FeedbackControl } from './FeedbackControl';

interface Message {
  role: 'user' | 'agent' | 'system';
  text: string;
  queryContext?: string;
}

export const VoiceInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState('Idle');
  const [lastQuery, setLastQuery] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleListening = () => {
    setIsListening(!isListening);
    setStatus(!isListening ? 'Listening...' : 'Idle');
    if (!isListening) {
      setMessages(prev => [...prev, { role: 'system', text: 'Mic enabled. Start speaking.' }]);
    }
  };

  // Mock function to simulate receiving a transcript from the server
  const receiveTranscript = (text: string) => {
    setMessages(prev => [...prev, { role: 'agent', text, queryContext: lastQuery }]);
  };

  return (
    <div className="voice-interface">
      <div className="voice-status">
        <span className={`indicator ${isListening ? 'active' : ''}`}></span>
        <span>Status: {status}</span>
      </div>
      
      <div className="transcript-area" ref={scrollRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`message-container ${msg.role}`}>
            <div className="message">
              <span className="role">{msg.role.toUpperCase()}:</span>
              <span className="text">{msg.text}</span>
            </div>
            {msg.role === 'agent' && (
              <FeedbackControl query={msg.queryContext || 'unknown'} response={msg.text} />
            )}
          </div>
        ))}
      </div>
      
      <div className="controls">
        <button 
          className={`mic-button ${isListening ? 'recording' : ''}`}
          onClick={() => {
            setLastQuery('What is the pressure?');
            toggleListening();
          }}
        >
          {isListening ? 'Stop Mic' : 'Start Mic'}
        </button>
        <button className="interrupt-button" onClick={() => receiveTranscript("INTERRUPT: Hazard detected!")}>
          Test Interrupt
        </button>
      </div>

      <style jsx>{`
        .voice-interface {
          display: flex;
          flex-direction: column;
          height: 100%;
          width: 100%;
          gap: 1rem;
        }
        .voice-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
        }
        .indicator {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #555;
        }
        .indicator.active {
          background: var(--danger);
          box-shadow: 0 0 8px var(--danger);
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
        .transcript-area {
          flex: 1;
          background: #000;
          border-radius: 4px;
          padding: 1rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          font-family: monospace;
          font-size: 0.85rem;
        }
        .message-container {
          display: flex;
          flex-direction: column;
        }
        .message {
          display: flex;
          gap: 0.5rem;
        }
        .role { font-weight: bold; opacity: 0.7; }
        .user .role { color: var(--accent); }
        .agent .role { color: var(--success); }
        .system .role { color: #888; }
        .controls {
          display: flex;
          gap: 1rem;
        }
        button {
          flex: 1;
          padding: 0.75rem;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: bold;
          transition: background 0.2s;
        }
        .mic-button { background: #333; color: white; }
        .mic-button.recording { background: var(--danger); }
        .interrupt-button { background: #444; color: white; }
      `}</style>
    </div>
  );
};
