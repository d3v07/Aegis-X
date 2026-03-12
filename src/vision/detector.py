from .yolo_inference import YOLODetector
import numpy as np

class HazardDetector:
    def __init__(self, model_path='yolov8n.pt'):
        self.detector = YOLODetector(model_path)

    def detect_hazards(self, frame: np.ndarray):
        """
        Public API for hazard detection.
        """
        return self.detector.check_hazards(frame)

    def health_check(self):
        return {"status": "ok", "engine": "yolo"}
