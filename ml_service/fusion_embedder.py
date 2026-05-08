"""
Fusion Embedder: FaceNet + ArcFace with Weighted Embedding Fusion
Uses prebuilt ONNX model for ArcFace (no compilation required)
"""

import os
import numpy as np
import cv2
import torch
import torch.nn as nn
from typing import Optional
from PIL import Image
import onnxruntime as ort

# FaceNet
from facenet_pytorch import InceptionResnetV1

# Embedding weights
FACENET_WEIGHT = 0.4
ARCFACE_WEIGHT = 0.6

# ArcFace ONNX model path - use local file if present, otherwise download
LOCAL_ARCFACE_PATH = os.path.join(os.path.dirname(__file__), "arcface.onnx")
ONNX_MODEL_PATH = LOCAL_ARCFACE_PATH  # Use local file directly


class FaceNetEmbedder(nn.Module):
    """FaceNet embedding model (512-dim)."""

    def __init__(self):
        super().__init__()
        self.model = InceptionResnetV1(pretrained='vggface2').eval()
        self.register_buffer = self.model.register_buffer

    def forward(self, x):
        return self.model(x)


class ArcFaceONNXEmbedder:
    """ArcFace embedding using prebuilt ONNX model with onnxruntime."""

    def __init__(self, model_path: str = ONNX_MODEL_PATH):
        self.session = None
        self.input_size = (112, 112)

        # Use local file if it exists
        if not os.path.exists(model_path):
            print(f"[WARN] ArcFace model not found at {model_path}, will use FaceNet only")
            return

        print("[INFO] Loading ArcFace ONNX model from local file...")
        try:
            options = ort.SessionOptions()
            # Removed problematic memory configuration options that cause bad allocation
            self.session = ort.InferenceSession(
                model_path,
                sess_options=options,
                providers=['CPUExecutionProvider']
            )
            print("[INFO] ArcFace ONNX model loaded successfully")
        except Exception as e:
            print(f"[WARN] ArcFace not available: {e}")
            print("[INFO] Using FaceNet only for recognition")
            self.session = None

    def preprocess(self, face_crop: np.ndarray) -> np.ndarray:
        """Preprocess face crop for ArcFace model."""
        # Resize to 112x112
        face = cv2.resize(face_crop, self.input_size)

        # Convert BGR to RGB
        face = cv2.cvtColor(face, cv2.COLOR_BGR2RGB)

        # Normalize to [0, 1] then scale to ImageNet range
        face = face.astype(np.float32) / 255.0
        mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
        std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
        face = (face - mean) / std

        # Change from HWC to CHW
        face = face.transpose(2, 0, 1)

        # Add batch dimension
        face = np.expand_dims(face, axis=0).astype(np.float32)

        return face

    def get_embedding(self, face_crop: np.ndarray) -> Optional[np.ndarray]:
        """Extract ArcFace embedding from face crop."""
        if self.session is None:
            return None

        try:
            preprocessed = self.preprocess(face_crop)

            # Run inference
            input_name = self.session.get_inputs()[0].name
            output = self.session.run(None, {input_name: preprocessed})

            # Get embedding (typically 512-dim)
            embedding = output[0].squeeze()

            return embedding.astype(np.float32)
        except Exception as e:
            print(f"[WARN] ArcFace embedding failed: {e}")
            return None


class FusionEmbedder:
    """Face embedding using weighted fusion of FaceNet and ArcFace."""

    def __init__(self):
        self.device = torch.device('cpu')

        # Load FaceNet
        print("[INFO] Loading FaceNet model...")
        self.facenet = FaceNetEmbedder()
        self.facenet.to(self.device)
        self.facenet.eval()
        print("[INFO] FaceNet loaded successfully")

        # Load ArcFace ONNX
        print("[INFO] Loading ArcFace ONNX model...")
        self.arcface = ArcFaceONNXEmbedder()
        print("[INFO] ArcFace ONNX loaded successfully")

    def normalize_embedding(self, embedding: np.ndarray) -> np.ndarray:
        """L2 normalize embedding."""
        norm = np.linalg.norm(embedding)
        if norm > 0:
            embedding = embedding / norm
        return embedding

    def get_facenet_embedding(self, face_crop: np.ndarray) -> Optional[np.ndarray]:
        """Get FaceNet embedding from face crop."""
        face_rgb = cv2.cvtColor(face_crop, cv2.COLOR_BGR2RGB)
        face_pil = Image.fromarray(face_rgb)
        face_tensor = torch.tensor(np.array(face_pil)).permute(2, 0, 1).unsqueeze(0).float() / 255.0

        mean = torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1)
        std = torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1)
        face_tensor = (face_tensor - mean) / std

        with torch.no_grad():
            embedding = self.facenet(face_tensor.to(self.device))
            embedding = embedding.squeeze().cpu().numpy()

        return self.normalize_embedding(embedding)

    def get_arcface_embedding(self, face_crop: np.ndarray) -> Optional[np.ndarray]:
        """Get ArcFace embedding from face crop."""
        arc_emb = self.arcface.get_embedding(face_crop)
        if arc_emb is not None:
            return self.normalize_embedding(arc_emb)
        return None

    def get_embedding(self, face_crop: np.ndarray) -> Optional[np.ndarray]:
        """Get fused embedding from face crop using weighted fusion."""
        # Get embeddings from both models
        facenet_emb = self.get_facenet_embedding(face_crop)
        arcface_emb = self.get_arcface_embedding(face_crop)

        if facenet_emb is None and arcface_emb is None:
            return None

        if facenet_emb is None:
            return arcface_emb

        if arcface_emb is None:
            return facenet_emb

        # Normalize both embeddings (already normalized but ensure)
        facenet_norm = self.normalize_embedding(facenet_emb)
        arcface_norm = self.normalize_embedding(arcface_emb)

        # Weighted fusion
        fused = FACENET_WEIGHT * facenet_norm + ARCFACE_WEIGHT * arcface_norm

        # L2 normalize final embedding
        fused_norm = self.normalize_embedding(fused)

        return fused_norm

    def get_embedding_facenet_only(self, face_crop: np.ndarray) -> Optional[np.ndarray]:
        """Get FaceNet embedding only (fallback)."""
        return self.get_facenet_embedding(face_crop)