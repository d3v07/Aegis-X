from .stream_handler import StreamHandler
from .yolo_inference import YOLODetector
import time
import json
import requests

class EdgeNode:
    def __init__(self, stream_source: str, model_path: str = 'yolov8n.pt', gateway_url: str = 'http://localhost:3000'):
        self.stream = StreamHandler(stream_source)
        self.detector = YOLODetector(model_path)
        self.gateway_url = gateway_url
        self.running = False

    def run(self):
        print(f"Starting Edge Node for stream: {self.stream.source}")
        self.stream.start()
        self.running = True
        
        try:
            while self.running:
                frame = self.stream.read()
                if frame is not None:
                    # 1. Run detection (automatically uses TensorRT if .engine exists)
                    hazards = self.detector.check_hazards(frame)
                    
                    # 2. If hazards found, dispatch to central gateway
                    if hazards:
                        self.dispatch_hazards(hazards)
                
                # Heartbeat to management API (simulated)
                self.send_heartbeat()
                
                time.sleep(0.03) # ~30 FPS throttle for the loop
        except KeyboardInterrupt:
            self.stop()

    def dispatch_hazards(self, hazards):
        print(f"HAZARD DETECTED: {json.dumps(hazards)}")
        try:
            # In a real system, this would send to the Node.js /api/chat or a dedicated event bus
            requests.post(f"{self.gateway_url}/api/nodes/event", json={"hazards": hazards}, timeout=1)
        except Exception as e:
            print(f"Failed to dispatch hazard event: {e}")

    def send_heartbeat(self):
        try:
            requests.post(f"{self.gateway_url}/api/nodes/heartbeat", json={"id": "edge-01", "latency": 5}, timeout=0.5)
        except:
            pass

    def stop(self):
        self.running = False
        self.stream.stop()
        print("Edge Node stopped.")

if __name__ == "__main__":
    node = EdgeNode(stream_source=0) # Use camera 0 for local test
    node.run()
