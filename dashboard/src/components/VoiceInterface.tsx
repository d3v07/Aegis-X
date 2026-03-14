import React, { useState, useEffect, useRef } from 'react';
import { FeedbackControl } from './FeedbackControl';

interface Message {
  role: 'user' | 'agent' | 'system';
  text: string;
  time: string;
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

  const getTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const toggleListening = () => {
    setIsListening(!isListening);
    setMessages(prev => [
      ...prev, 
      { 
        role: 'system', 
        text: isListening ? 'Microphone muted.' : 'Microphone active. Awaiting voice input...', 
        time: getTime() 
      }
    ]);
  };

  const receiveTranscript = (text: string) => {
    setMessages(prev => [...prev, { role: 'agent', text, time: getTime(), queryContext: 'simulate' }]);
  };

  return (
    <div className="voice-interface">
      <div className="transcript-area" ref={scrollRef}>
        <div className="message system">
          <span className="time">{getTime()}</span>
          <span className="text">Connected to Aegis-X Dispatch.</span>
        </div>
        {messages.map((msg, i) => (
          <div key={i} className={`message-row ${msg.role}`}>
            <div className="message-content">
              <span className="time">{msg.time}</span>
              <span className="sender">{msg.role === 'user' ? 'Operator' : msg.role === 'agent' ? 'AI Assistant' : 'System'}:</span>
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
          className="btn"
          onClick={toggleListening}
          style={{ backgroundColor: isListening ? 'var(--danger-color)' : 'var(--primary-color)' }}
        >
          {isListening ? 'Stop Recording' : 'Start Recording'}
        </button>
        <button className="btn btn-danger" onClick={() => receiveTranscript("Safety Alert: Worker in Zone B is missing a hardhat. Commencing shutdown protocol.")}>
          Simulate Hazard Alert
        </button>
      </div>

      <style jsx>{`
        .voice-interface {
          display: flex;
          flex-direction: column;
          height: 100%;
          gap: 1rem;
        }
        .transcript-area {
          flex: 1;
          background: #fafbfc;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          padding: 1rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .message-row {
          display: flex;
          flex-direction: column;
          background: white;
          padding: 0.5rem 0.75rem;
          border-radius: 4px;
          border: 1px solid var(--border-color);
          box-shadow: 0 1px 2px rgba(0,0,0,0.02);
        }
        .message-content {
          display: flex;
          gap: 0.5rem;
          align-items: baseline;
          font-size: 0.9rem;
        }
        .time {
          font-size: 0.75rem;
          color: #7a869a;
          min-width: 65px;
        }
        .sender {
          font-weight: 600;
        }
        .user .sender { color: var(--primary-color); }
        .agent .sender { color: var(--success-color); }
        .system .message-content { color: #6d6a61; font-style: italic; background: transparent; border: none; box-shadow: none; padding: 0;}
        .system { background: transparent; border: none; box-shadow: none; padding: 0;}
        
        .feedback-wrapper {
          padding-left: 75px;
          margin-top: 0.5rem;
        }

        .controls {
          display: flex;
          gap: 0.75rem;
        }
      `}</style>
    </div>
  );
};