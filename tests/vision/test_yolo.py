import pytest
from unittest.mock import MagicMock, patch
import numpy as np
import sys
import os

# Ensure src is in the python path for testing
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from src.vision.yolo_inference import YOLODetector

def test_yolo_detector_initialization():
    with patch('src.vision.yolo_inference.YOLO') as mock_yolo:
        detector = YOLODetector(model_path='yolov8n.pt')
        assert detector is not None
        mock_yolo.assert_called_once_with('yolov8n.pt')

def test_yolo_detector_inference():
    with patch('src.vision.yolo_inference.YOLO') as mock_yolo:
        # Mocking YOLO result
        mock_result = MagicMock()
        mock_boxes = MagicMock()
        mock_boxes.xyxy = np.array([[10, 20, 100, 200]]) # x1, y1, x2, y2
        mock_boxes.conf = np.array([0.9])
        mock_boxes.cls = np.array([0]) # Assume 0 is 'person' or similar
        mock_boxes.id = np.array([1]) # Track ID
        mock_boxes.__len__.return_value = 1
        mock_result.boxes = mock_boxes
        # It's using .track() now
        mock_yolo.return_value.track.return_value = [mock_result]
        
        detector = YOLODetector()
        frame = np.zeros((640, 640, 3), dtype=np.uint8)
        detections = detector.detect(frame)
        
        assert len(detections) == 1
        assert detections[0]['bbox'] == [10.0, 20.0, 100.0, 200.0]
        assert detections[0]['confidence'] == 0.9
        assert detections[0]['class_id'] == 0
        assert detections[0]['track_id'] == 1

def test_yolo_detector_hazard_check():
    # Placeholder for hazard detection logic (e.g., missing helmet)
    with patch('src.vision.yolo_inference.YOLO') as mock_yolo:
        detector = YOLODetector()
        # Mocking detections: one person (class 0) and no helmet (class 1)
        mock_result = MagicMock()
        mock_boxes = MagicMock()
        mock_boxes.xyxy = np.array([[10, 20, 100, 200]])
        mock_boxes.conf = np.array([0.9])
        mock_boxes.cls = np.array([0])
        mock_boxes.id = np.array([2])
        mock_boxes.__len__.return_value = 1
        mock_result.boxes = mock_boxes
        mock_yolo.return_value.track.return_value = [mock_result]
        
        hazards = detector.check_hazards(np.zeros((640, 640, 3)))
        assert "Missing PPE" in hazards[0]['type']
