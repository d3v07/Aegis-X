import React, { useState } from 'react';

interface FeedbackControlProps {
  query: string;
  response: string;
}

export const FeedbackControl: React.FC<FeedbackControlProps> = ({ query, response }) => {
  const [submitted, setSubmitted] = useState(false);

  const handleFeedback = async (rating: number) => {
    try {
      // In a real app, this would use the real JWT token from context/store
      const token = 'mock_token'; 
      
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ query, response, rating })
      });

      if (res.ok) {
        setSubmitted(true);
      }
    } catch (error) {
      console.error('Failed to submit feedback');
    }
  };

  if (submitted) {
    return <div className="feedback-thanks">Thank you for your feedback!</div>;
  }

  return (
    <div className="feedback-control">
      <span>Was this helpful?</span>
      <button onClick={() => handleFeedback(1)} title="Helpful">👍</button>
      <button onClick={() => handleFeedback(-1)} title="Not Helpful">👎</button>
      
      <style jsx>{`
        .feedback-control {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          margin-top: 0.5rem;
          opacity: 0.8;
        }
        button {
          background: none;
          border: 1px solid #444;
          cursor: pointer;
          border-radius: 4px;
          padding: 2px 6px;
          transition: background 0.2s;
        }
        button:hover { background: #333; }
        .feedback-thanks {
          font-size: 0.8rem;
          color: var(--success);
          margin-top: 0.5rem;
        }
      `}</style>
    </div>
  );
};
