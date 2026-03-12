import React, { useRef, useEffect } from 'react';

interface Detection {
  bbox: [number, number, number, number];
  name: string;
  confidence: number;
}

export const LiveStream: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Mock rendering loop for bounding boxes
    const interval = setInterval(() => {
      drawDetections();
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const drawDetections = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Mock detections: one person and one helmet
    const detections: Detection[] = [
      { bbox: [100, 50, 300, 450], name: 'person', confidence: 0.95 },
      { bbox: [180, 60, 250, 130], name: 'helmet', confidence: 0.88 },
    ];

    detections.forEach(det => {
      const [x1, y1, x2, y2] = det.bbox;
      ctx.strokeStyle = det.name === 'helmet' ? '#0e8a16' : '#0070f3';
      ctx.lineWidth = 2;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      
      ctx.fillStyle = ctx.strokeStyle;
      ctx.font = '12px Arial';
      ctx.fillText(`${det.name} ${(det.confidence * 100).toFixed(0)}%`, x1, y1 > 20 ? y1 - 5 : y1 + 15);
    });
  };

  return (
    <div className="live-stream-container">
      <video 
        ref={videoRef} 
        className="video-feed"
        poster="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=600"
      />
      <canvas 
        ref={canvasRef} 
        className="detection-overlay"
        width={600}
        height={400}
      />
      
      <style jsx>{`
        .live-stream-container {
          position: relative;
          width: 100%;
          height: 100%;
          background: #000;
          overflow: hidden;
          border-radius: 4px;
        }
        .video-feed {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.6;
        }
        .detection-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
};
