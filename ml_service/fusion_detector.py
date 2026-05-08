"""
Fusion Detector: YOLOv8n (PyTorch) + RetinaFace (ONNX) with Weighted Box Fusion
"""

import os
import sys
import numpy as np
import cv2
from typing import List, Dict, Optional
from PIL import Image
import onnxruntime as ort

import logging
logging.getLogger("ultralytics").setLevel(logging.WARNING)

class SuppressStdout:
    def __enter__(self):
        self._original_stdout = sys.stdout
        self._original_stderr = sys.stderr
        sys.stdout = open(os.devnull, 'w')
        sys.stderr = open(os.devnull, 'w')
        
    def __exit__(self, exc_type, exc_val, exc_tb):
        sys.stdout.close()
        sys.stderr.close()
        sys.stdout = self._original_stdout
        sys.stderr = self._original_stderr

# Model paths
YOLOV8_MODEL_PATH = "yolov8n.pt"
RETINAFACE_ONNX_PATH = os.path.join(os.path.dirname(__file__), "retinaface.onnx")

# Detection weights
YOLOV8_WEIGHT = 0.5
RETINAFACE_WEIGHT = 0.5
IOU_THRESHOLD = 0.5
SKIP_BOX_THRESHOLD = 0.01


class YOLOv8Detector:
    """YOLOv8n face detection using PyTorch via ultralytics."""

    def __init__(self, model_path: str = YOLOV8_MODEL_PATH):
        from ultralytics import YOLO

        print("[INFO] Loading YOLOv8n model...")
        self.model = YOLO(model_path)
        print("[INFO] YOLOv8n loaded successfully")

    def detect(self, image: np.ndarray) -> List[Dict]:
        """Detect faces using YOLOv8n."""
        import tempfile
        import os
        
        # Save to a temporary file to bypass Ultralytics 8.0.0 bugs with passing arrays/PIL images directly
        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
            tmp_path = tmp.name
            
        cv2.imwrite(tmp_path, image)
        try:
            with SuppressStdout():
                results = self.model(tmp_path, verbose=False)
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
        boxes = []
        h, w = image.shape[:2]

        for result in results:
            if hasattr(result, 'boxes'):
                # Handle newer Ultralytics format (>= 8.0.50)
                if result.boxes is None:
                    continue
                for box in result.boxes:
                    xyxy = box.xyxy[0].cpu().numpy()
                    conf = float(box.conf[0].cpu().numpy())

                    if conf < 0.25:
                        continue

                    x1 = max(0, int(xyxy[0]))
                    y1 = max(0, int(xyxy[1]))
                    x2 = min(w, max(x1, int(xyxy[2])))
                    y2 = min(h, max(y1, int(xyxy[3])))
                    boxes.append({
                        "box": [int(x1), int(y1), int(x2), int(y2)],
                        "confidence": conf,
                        "source": "yolov8"
                    })
            else:
                # Handle raw tensor format (Ultralytics 8.0.0)
                # result is a tensor of shape [num_boxes, 6]
                if not hasattr(result, 'shape') or len(result.shape) != 2:
                    continue
                
                for i in range(result.shape[0]):
                    box = result[i].cpu().numpy()
                    if len(box) >= 6:
                        conf = box[4]
                        cls = box[5]
                        x1 = max(0, int(box[0]))
                        y1 = max(0, int(box[1]))
                        x2 = min(w, max(x1, int(box[2])))
                        y2 = min(h, max(y1, int(box[3])))
                        if conf < 0.25:
                            continue
                        boxes.append({
                            "box": [int(x1), int(y1), int(x2), int(y2)],
                            "confidence": float(conf),
                            "source": "yolov8"
                        })

        return boxes


class ONNXRetinaFace:
    """RetinaFace detection using ONNX runtime."""

    def __init__(self, model_path: str = RETINAFACE_ONNX_PATH):
        # Skip download - use local file only or disable RetinaFace
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"RetinaFace model not found at {model_path}")

        print("[INFO] Loading RetinaFace ONNX model...")
        options = ort.SessionOptions()
        # Removed problematic memory configuration options that cause bad allocation
        self.session = ort.InferenceSession(
            model_path,
            sess_options=options,
            providers=['CPUExecutionProvider']
        )
        self.input_name = self.session.get_inputs()[0].name
        self.output_names = [out.name for out in self.session.get_outputs()]
        print("[INFO] RetinaFace ONNX loaded successfully")

    def detect(self, image: np.ndarray) -> List[Dict]:
        """Detect faces using RetinaFace ONNX."""
        img_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        img_resized = cv2.resize(img_rgb, (640, 640))
        img_input = img_resized.astype(np.float32)
        img_input = img_input.transpose(2, 0, 1).reshape(1, 3, 640, 640)

        outputs = self.session.run(self.output_names, {self.input_name: img_input})

        boxes = outputs[0][0]
        scores = outputs[1][0] if len(outputs) > 1 else None

        results = []
        h, w = image.shape[:2]

        if boxes is not None and len(boxes) > 0:
            for i, box in enumerate(boxes):
                raw_conf = scores[i] if scores is not None else 0.5
                if isinstance(raw_conf, (np.ndarray, list)):
                    if len(raw_conf) >= 2:
                        conf = raw_conf[1]  # Index 1 is face probability
                    elif len(raw_conf) == 1:
                        conf = raw_conf[0]
                    else:
                        conf = 0.0
                else:
                    conf = raw_conf
                
                conf = float(conf)
                
                if conf < 0.25:
                    continue

                x1, y1, x2, y2 = box
                x1 = max(0, x1 * w / 640)
                y1 = max(0, y1 * h / 640)
                x2 = min(w, max(x1, x2 * w / 640))
                y2 = min(h, max(y1, y2 * h / 640))
                
                # Skip zero area boxes
                if int(x2) <= int(x1) or int(y2) <= int(y1):
                    continue

                results.append({
                    "box": [int(x1), int(y1), int(x2), int(y2)],
                    "confidence": float(conf),
                    "source": "retinaface"
                })

        return results


class FusionDetector:
    """Face detection using YOLOv8n + RetinaFace with Weighted Box Fusion."""

    def __init__(self):
        print("[INFO] Initializing YOLOv8n face detector...")
        self.yolo = YOLOv8Detector()

        self.retina = None
        try:
            print("[INFO] Initializing RetinaFace detector...")
            self.retina = ONNXRetinaFace()
        except Exception as e:
            print(f"[WARN] RetinaFace not available: {e}")
            print("[INFO] Using YOLOv8n only for detection")

    def detect(self, image: np.ndarray) -> List[Dict]:
        """Detect faces using fusion of YOLOv8n and RetinaFace with WBF."""
        yolov8_boxes = self.yolo.detect(image)
        retina_boxes = self.retina.detect(image) if self.retina else []

        all_boxes = yolov8_boxes + retina_boxes

        if len(all_boxes) == 0:
            return []

        if not self.retina or len(retina_boxes) == 0:
            return yolov8_boxes

        try:
            from ensemble_boxes import weighted_boxes_fusion

            h, w = image.shape[:2]

            boxes_list = []
            scores_list = []
            labels_list = []

            yolo_boxes_norm = []
            yolo_scores = []
            for box in yolov8_boxes:
                x1, y1, x2, y2 = box["box"]
                yolo_boxes_norm.append([x1/w, y1/h, x2/w, y2/h])
                yolo_scores.append(box["confidence"])
            boxes_list.append(yolo_boxes_norm)
            scores_list.append(yolo_scores)
            labels_list.append([0] * len(yolo_boxes_norm))

            retina_boxes_norm = []
            retina_scores = []
            for box in retina_boxes:
                x1, y1, x2, y2 = box["box"]
                retina_boxes_norm.append([x1/w, y1/h, x2/w, y2/h])
                retina_scores.append(box["confidence"])
            boxes_list.append(retina_boxes_norm)
            scores_list.append(retina_scores)
            labels_list.append([1] * len(retina_boxes_norm))

            boxes_fused, scores_fused, _ = weighted_boxes_fusion(
                boxes_list,
                scores_list,
                labels_list,
                weights=[YOLOV8_WEIGHT, RETINAFACE_WEIGHT],
                iou_thr=IOU_THRESHOLD,
                skip_box_thr=SKIP_BOX_THRESHOLD
            )

            fused_boxes = []
            for i, (box_norm, score) in enumerate(zip(boxes_fused, scores_fused)):
                x1, y1, x2, y2 = box_norm
                fused_boxes.append({
                    "box": [int(x1*w), int(y1*h), int(x2*w), int(y2*h)],
                    "confidence": float(score),
                    "idx": i
                })

            fused_boxes.sort(key=lambda x: x["confidence"], reverse=True)
            return fused_boxes

        except Exception as e:
            print(f"[WARN] WBF failed: {e}")
            return yolov8_boxes

    def detect_single(self, image: np.ndarray) -> Optional[Dict]:
        """Detect only the best face."""
        faces = self.detect(image)
        if not faces:
            return None
        return max(faces, key=lambda x: x["confidence"])
