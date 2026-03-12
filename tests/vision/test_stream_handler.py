import pytest
from unittest.mock import MagicMock, patch
import numpy as np
import sys
import os

# Ensure src is in the python path for testing
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from src.vision.stream_handler import StreamHandler

def test_stream_handler_initialization():
    handler = StreamHandler("rtsp://mock")
    assert handler.source == "rtsp://mock"
    assert handler.running is False

def test_stream_handler_read():
    handler = StreamHandler("rtsp://mock")
    
    # Mocking frame presence
    handler.frame = np.zeros((640, 640, 3), dtype=np.uint8)
    
    frame = handler.read()
    assert frame is not None
    assert frame.shape == (640, 640, 3)

@patch('cv2.VideoCapture')
def test_stream_handler_start_stop(mock_video_capture):
    mock_cap = MagicMock()
    mock_cap.isOpened.return_value = True
    mock_cap.read.return_value = (True, np.zeros((640, 640, 3), dtype=np.uint8))
    mock_video_capture.return_value = mock_cap
    
    handler = StreamHandler("rtsp://mock")
    handler.start()
    
    assert handler.running is True
    assert handler.thread is not None
    assert handler.thread.is_alive()
    
    handler.stop()
    assert handler.running is False
    mock_cap.release.assert_called_once()
