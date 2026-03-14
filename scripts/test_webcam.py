import cv2
import sys
import os

# Ensure src is in the python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../')))

from src.vision.yolo_inference import YOLODetector
from src.vision.stream_handler import StreamHandler

def run_webcam_test():
    print("="*50)
    print("AEGIS-X LOCAL VISION TEST INITIATED")
    print("="*50)
    print("NOTE ON MODELS:")
    print("- Currently using the default 'yolov8n.pt' (COCO dataset).")
    print("- In COCO, class 0 is 'person'.")
    print("- We have temporarily mapped COCO class 1 ('bicycle') to 'helmet' for demonstration purposes.")
    print("- To test the hazard logic without a real hardhat model, hold up a picture of a bicycle near your head.")
    print("- To use a real PPE model, place 'ppe.pt' in the root directory and update YOLODetector initialization.\n")
    
    print("Initializing YOLODetector (downloading yolov8n.pt if missing)...")
    
    # Example of how to load a real model if it exists:
    # model_path = 'ppe.pt' if os.path.exists('ppe.pt') else 'yolov8n.pt'
    # detector = YOLODetector(model_path=model_path)
    
    detector = YOLODetector()
    
    # Use local webcam (usually index 0)
    print("Connecting to local webcam...")
    stream = StreamHandler(0)
    stream.start()
    
    print("\n>>> LIVE FEED ACTIVE. Press 'q' in the video window to quit. <<<")
    
    try:
        while stream.running:
            frame = stream.read()
            if frame is None:
                continue
                
            # Run inference and get hazard analysis
            hazards = detector.check_hazards(frame)
            detections = detector.detect(frame)
            
            # Draw detections
            for det in detections:
                x1, y1, x2, y2 = map(int, det['bbox'])
                name = det['name']
                conf = det['confidence']
                track_id = det.get('track_id', -1)
                
                color = (0, 255, 0) if name == 'helmet' else (255, 0, 0)
                
                cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
                cv2.putText(frame, f"{name} {track_id} ({conf:.2f})", (x1, y1 - 10), 
                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

            # Draw hazards
            for hazard in hazards:
                x1, y1, x2, y2 = map(int, hazard['location'])
                cv2.putText(frame, "HAZARD: NO HELMET", (x1, y2 + 20), 
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)
            
            # Show the frame
            cv2.imshow("Aegis-X Vision Test", frame)
            
            if cv2.waitKey(1) & 0xFF == ord('q'):
                print("\nQuit signal received. Shutting down stream...")
                break
    except KeyboardInterrupt:
        print("\nProcess interrupted by user. Shutting down...")
    finally:
        stream.stop()
        cv2.destroyAllWindows()
        print("Vision test terminated cleanly.")

if __name__ == "__main__":
    run_webcam_test()
