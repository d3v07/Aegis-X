import pytest
import sys
import os
from unittest.mock import patch

# Ensure src is in the python path for testing
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from src.vision.detector import HazardDetector

def test_detector_initialization():
    with patch('src.vision.yolo_inference.YOLO'):
        detector = HazardDetector()
        assert detector is not None

def test_detector_health_check():
    with patch('src.vision.yolo_inference.YOLO'):
        detector = HazardDetector()
        assert detector.health_check() == {"status": "ok", "engine": "yolo"}
