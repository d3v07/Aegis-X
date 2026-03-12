from ultralytics import YOLO

def export_to_tensorrt(model_path='yolov8n.pt'):
    """
    Exports a PyTorch YOLOv8 model to a TensorRT engine.
    Requires tensorrt and CUDA to be installed.
    """
    try:
        model = YOLO(model_path)
        # Exporting to TensorRT with half-precision and dynamic axes
        model.export(format='engine', dynamic=True, half=True)
        print(f"Successfully exported {model_path} to TensorRT format.")
    except Exception as e:
        print(f"Failed to export model to TensorRT: {e}")

if __name__ == "__main__":
    export_to_tensorrt()
