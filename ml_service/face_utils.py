import numpy as np
import cv2
import torch
from facenet_pytorch import MTCNN
from PIL import Image
from typing import List, Optional
import os


class FaceDetector:
    """Face detection using MTCNN (RetinaFace alternative)."""

    def __init__(self):
        self.device = torch.device('cpu')
        self.mtcnn = MTCNN(
            margins=[0, 0, 0],
            keep_all=False,
            device=self.device,
            post_process=False
        )

    def detect(self, image: np.ndarray) -> Optional[dict]:
        """Detect face in image, return bounding box and landmarks."""
        img_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        img_pil = Image.fromarray(img_rgb)

        boxes, probs = self.mtcnn.detect(img_pil)

        if boxes is None or len(boxes) == 0:
            return None

        best_idx = np.argmax(probs)
        box = boxes[best_idx]
        x1, y1, x2, y2 = map(int, box)

        return {
            "box": [x1, y1, x2, y2],
            "confidence": float(probs[best_idx])
        }


class FaceProcessor:
    """Face processing utilities."""

    @staticmethod
    def preprocess_face(image: np.ndarray, box: List[int], size: tuple = (160, 160)) -> np.ndarray:
        """Crop and resize face region."""
        x1, y1, x2, y2 = box
        face = image[y1:y2, x1:x2]

        if face.size == 0:
            return np.zeros((*size, 3), dtype=np.uint8)

        face = cv2.resize(face, size)
        return face

    @staticmethod
    def normalize_face(face: np.ndarray) -> np.ndarray:
        """Normalize face pixel values."""
        face = face.astype(np.float32) / 255.0
        mean = np.array([0.485, 0.456, 0.406])
        std = np.array([0.229, 0.224, 0.225])
        face = (face - mean) / std
        return face.transpose(2, 0, 1)
