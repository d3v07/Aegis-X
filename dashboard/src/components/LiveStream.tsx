import React, { useRef, useEffect } from 'react';

interface Detection {
  bbox: [number, number, number, number];
  name: string;
  confidence: number;
}

export const LiveStream: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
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

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const timeOffset = Date.now() / 1000;
    const swayX = Math.sin(timeOffset) * 10;

    const detections: Detection[] = [
      { bbox: [100 + swayX, 50, 300 + swayX, 450], name: 'Worker', confidence: 0.95 },
      { bbox: [180 + swayX, 60, 250 + swayX, 130], name: 'Helmet (PPE)', confidence: 0.88 },
    ];

    detections.forEach(det => {
      const [x1, y1, x2, y2] = det.bbox;
      const w = x2 - x1;
      const h = y2 - y1;
      
      const isHelmet = det.name.includes('Helmet');
      
      // Clean enterprise bounding boxes
      ctx.strokeStyle = isHelmet ? '#0a6b49' : '#c74634';
      ctx.lineWidth = 2;
      ctx.strokeRect(x1, y1, w, h);

      // Label background
      ctx.fillStyle = isHelmet ? '#0a6b49' : '#c74634';
      const textWidth = ctx.measureText(`${det.name} ${(det.confidence * 100).toFixed(0)}%`).width;
      ctx.fillRect(x1, y1 - 24, textWidth + 12, 24);
      
      // Label text
      ctx.fillStyle = '#ffffff';
      ctx.font = '500 12px "Inter", -apple-system, sans-serif';
      ctx.fillText(`${det.name} ${(det.confidence * 100).toFixed(0)}%`, x1 + 6, y1 - 8);
    });
  };

  return (
    <div className="live-stream-container">
      <video 
        className="video-feed"
        poster="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800"
      />
      <canvas 
        ref={canvasRef} 
        className="detection-canvas"
        width={800}
        height={600}
      />
      <style jsx>{`
        .live-stream-container {
          position: relative;
          width: 100%;
          height: 100%;
          background: #f3f2ee;
          overflow: hidden;
        }
        .video-feed {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .detection-canvas {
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