from ultralytics import YOLO
import numpy as np
import os

class YOLODetector:
    def __init__(self, model_path='yolov8n.pt'):
        """
        Initializes the YOLO detector. Loads TensorRT engine if available for lower latency.
        """
        engine_path = model_path.replace('.pt', '.engine')
        if os.path.exists(engine_path):
            self.model = YOLO(engine_path, task='detect')
        else:
            self.model = YOLO(model_path)
            
        self.class_names = {0: 'person', 1: 'helmet'}

    def detect(self, frame: np.ndarray):
        """
        Runs inference on a single frame using ByteTrack.
        """
        results = self.model.track(frame, persist=True, tracker="bytetrack.yaml", verbose=False)
        detections = []
        for r in results:
            boxes = r.boxes
            if boxes is None or len(boxes) == 0:
                continue
            for i in range(len(boxes)):
                track_id = int(boxes.id[i]) if boxes.id is not None else -1
                detections.append({
                    'bbox': boxes.xyxy[i].tolist(),
                    'confidence': float(boxes.conf[i]),
                    'class_id': int(boxes.cls[i]),
                    'track_id': track_id,
                    'name': self.class_names.get(int(boxes.cls[i]), 'unknown')
                })
        return detections

    def check_hazards(self, frame: np.ndarray):
        """
        Identifies safety hazards such as missing PPE (helmets).
        Uses tracking IDs to maintain state (future extension).
        """
        detections = self.detect(frame)
        people = [d for d in detections if d['name'] == 'person']
        helmets = [d for d in detections if d['name'] == 'helmet']
        
        hazards = []
        for person in people:
            person_bbox = person['bbox']
            # Head region is roughly the top 20% of the person bbox
            head_region = [person_bbox[0], person_bbox[1], person_bbox[2], 
                           person_bbox[1] + (person_bbox[3] - person_bbox[1]) * 0.2]
            
            has_helmet = any(self._is_overlapping(head_region, h['bbox']) for h in helmets)
            if not has_helmet:
                hazards.append({
                    'type': 'Missing PPE: Helmet',
                    'severity': 'high',
                    'location': person_bbox,
                    'track_id': person['track_id']
                })
        return hazards

    def _is_overlapping(self, box1, box2):
        """ Checks if two bounding boxes overlap. """
        return not (box1[2] < box2[0] or box1[0] > box2[2] or 
                    box1[3] < box2[1] or box1[1] > box2[3])
