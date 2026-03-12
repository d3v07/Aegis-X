from ultralytics import YOLO
import numpy as np

class YOLODetector:
    def __init__(self, model_path='yolov8n.pt'):
        """
        Initializes the YOLO detector with a given model path.
        For industrial safety, we would use a custom trained model for PPE.
        """
        self.model = YOLO(model_path)
        # Assuming class 0 is 'person' and class 1 is 'helmet'
        # In a real-world scenario, we'd define this based on the model's metadata
        self.class_names = {0: 'person', 1: 'helmet'}

    def detect(self, frame: np.ndarray):
        """
        Runs inference on a single frame and returns bounding box metadata.
        """
        results = self.model(frame)
        detections = []
        for r in results:
            boxes = r.boxes
            for i in range(len(boxes)):
                detections.append({
                    'bbox': boxes.xyxy[i].tolist(),
                    'confidence': float(boxes.conf[i]),
                    'class_id': int(boxes.cls[i]),
                    'name': self.class_names.get(int(boxes.cls[i]), 'unknown')
                })
        return detections

    def check_hazards(self, frame: np.ndarray):
        """
        Identifies safety hazards such as missing PPE (helmets).
        """
        detections = self.detect(frame)
        people = [d for d in detections if d['name'] == 'person']
        helmets = [d for d in detections if d['name'] == 'helmet']
        
        hazards = []
        for person in people:
            # Simple check: is there a helmet whose bounding box intersects with person's head region?
            # For brevity, we'll implement a simple person-count vs helmet-count logic
            # or check if any helmet exists in the frame.
            person_bbox = person['bbox']
            # Head region is roughly the top 20% of the person bbox
            head_region = [person_bbox[0], person_bbox[1], person_bbox[2], 
                           person_bbox[1] + (person_bbox[3] - person_bbox[1]) * 0.2]
            
            has_helmet = any(self._is_overlapping(head_region, h['bbox']) for h in helmets)
            if not has_helmet:
                hazards.append({
                    'type': 'Missing PPE: Helmet',
                    'severity': 'high',
                    'location': person_bbox
                })
        return hazards

    def _is_overlapping(self, box1, box2):
        """ Checks if two bounding boxes overlap. """
        return not (box1[2] < box2[0] or box1[0] > box2[2] or 
                    box1[3] < box2[1] or box1[1] > box2[3])
