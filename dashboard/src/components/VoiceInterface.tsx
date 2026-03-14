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
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleListening = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setMessages(prev => [...prev, { role: 'system', text: '> TX_OPEN: AWAITING_INPUT...' }]);
    } else {
      setMessages(prev => [...prev, { role: 'system', text: '> TX_CLOSED.' }]);
    }
  };

  const receiveTranscript = (text: string) => {
    setMessages(prev => [...prev, { role: 'agent', text, queryContext: 'simulate' }]);
  };

  return (
    <div className="voice-interface">
      <div className="transcript-area" ref={scrollRef}>
        <div className="message system">
          <span className="text">INIT_HANDSHAKE: OK. SECURE_CHANNEL_ESTABLISHED.</span>
        </div>
        {messages.map((msg, i) => (
          <div key={i} className={`message-container ${msg.role}`}>
            <div className="message">
              <span className="role">[{msg.role === 'user' ? 'OP' : msg.role === 'agent' ? 'AI' : 'SYS'}]: </span>
              <span className="text">{msg.text}</span>
            </div>
            {msg.role === 'agent' && (
              <div className="feedback-wrapper">
                <FeedbackControl query={msg.queryContext || 'unknown'} response={msg.text} />
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="controls">
        <button 
          className={`term-btn ${isListening ? 'recording' : ''}`}
          onClick={toggleListening}
        >
          {isListening ? '[ STOP_TX ]' : '[ START_TX ]'}
        </button>
        <button className="term-btn alert" onClick={() => receiveTranscript("WARN: HAZARD_DETECTED_OVERRIDE")}>
          [ INJECT_HAZARD ]
        </button>
      </div>

      <style jsx>{`
        .voice-interface {
          display: flex;
          flex-direction: column;
          height: 100%;
          gap: 0.5rem;
        }
        .transcript-area {
          flex: 1;
          background: rgba(0,0,0,0.5);
          border: 1px solid var(--term-dim);
          padding: 0.5rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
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
        .role { font-weight: bold; opacity: 0.8; }
        .user .role { color: var(--term-warn); }
        .agent .role { color: var(--term-fg); }
        .system { color: var(--term-dim); font-style: italic; }
        
        .feedback-wrapper {
          padding-left: 3rem;
          margin-top: 0.2rem;
        }

        .controls {
          display: flex;
          gap: 0.5rem;
        }
        .term-btn {
          flex: 1;
          padding: 0.25rem;
          background: transparent;
          color: var(--term-fg);
          border: 1px solid var(--term-dim);
          font-family: inherit;
          cursor: pointer;
          font-weight: bold;
          transition: all 0.2s;
        }
        .term-btn:hover {
          background: var(--term-dim);
          color: var(--term-bg);
        }
        .term-btn.recording { 
          color: var(--term-warn);
          border-color: var(--term-warn);
          animation: blink 1s infinite;
        }
        .term-btn.alert {
          color: var(--term-err);
          border-color: var(--term-err);
        }
        .term-btn.alert:hover {
          background: var(--term-err);
          color: var(--term-bg);
        }
        @keyframes blink {
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};