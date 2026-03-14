import React, { useRef, useEffect, useState } from 'react';

interface Detection {
  bbox: [number, number, number, number];
  name: string;
  confidence: number;
}

export const LiveStream: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frameId, setFrameId] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFrameId(prev => prev + 1);
      drawDetections();
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const drawDetections = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Simulate "Night Vision" / Terminal radar look
    ctx.fillStyle = '#010a02';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid lines
    ctx.strokeStyle = '#05220a';
    ctx.lineWidth = 1;
    for(let i=0; i<canvas.width; i+=40) { ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i,canvas.height); ctx.stroke(); }
    for(let i=0; i<canvas.height; i+=40) { ctx.beginPath(); ctx.moveTo(0,i); ctx.lineTo(canvas.width,i); ctx.stroke(); }

    const timeOffset = Date.now() / 1000;
    const swayX = Math.sin(timeOffset) * 10;

    const detections: Detection[] = [
      { bbox: [100 + swayX, 50, 300 + swayX, 450], name: 'OBJ_PERSON', confidence: 0.95 },
      { bbox: [180 + swayX, 60, 250 + swayX, 130], name: 'OBJ_HELMET', confidence: 0.88 },
    ];

    detections.forEach(det => {
      const [x1, y1, x2, y2] = det.bbox;
      const w = x2 - x1;
      const h = y2 - y1;
      
      const isHelmet = det.name === 'OBJ_HELMET';
      ctx.strokeStyle = isHelmet ? '#33ff00' : '#ffcc00';
      ctx.lineWidth = 1;
      
      // Draw targeting corners instead of full box
      const len = 15;
      ctx.beginPath();
      ctx.moveTo(x1, y1+len); ctx.lineTo(x1, y1); ctx.lineTo(x1+len, y1); // TL
      ctx.moveTo(x2-len, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1+len); // TR
      ctx.moveTo(x2, y2-len); ctx.lineTo(x2, y2); ctx.lineTo(x2-len, y2); // BR
      ctx.moveTo(x1+len, y2); ctx.lineTo(x1, y2); ctx.lineTo(x1, y2-len); // BL
      ctx.stroke();

      // Overlay text
      ctx.fillStyle = ctx.strokeStyle;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`[${det.name}] CONF:${(det.confidence * 100).toFixed(0)}%`, x1 + 4, y1 - 4);
      
      if (!isHelmet) {
        ctx.fillStyle = 'rgba(255, 204, 0, 0.1)';
        ctx.fillRect(x1, y1, w, h);
      }
    });

    // Crosshair
    ctx.strokeStyle = 'rgba(51, 255, 0, 0.3)';
    ctx.beginPath();
    ctx.moveTo(canvas.width/2, 0); ctx.lineTo(canvas.width/2, canvas.height);
    ctx.moveTo(0, canvas.height/2); ctx.lineTo(canvas.width, canvas.height/2);
    ctx.stroke();
  };

  return (
    <div className="live-stream-container">
      <div className="telemetry-overlay">
        <div>STREAM: RTSP://192.168.1.104:554/CH1</div>
        <div>FPS: 29.97 | TENSORRT: ENABLED | LATENCY: 12ms</div>
        <div>FRAME_ID: {frameId.toString().padStart(8, '0')}</div>
      </div>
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
          background: #000;
          display: flex;
          justify-content: center;
          align-items: center;
          border: 1px solid var(--term-dim);
          overflow: hidden;
        }
        .detection-canvas {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .telemetry-overlay {
          position: absolute;
          top: 0.5rem;
          left: 0.5rem;
          font-size: 0.7rem;
          color: var(--term-dim);
          z-index: 10;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
};