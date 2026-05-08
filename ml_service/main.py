import os
import numpy as np
import cv2
import traceback
from contextlib import asynccontextmanager
from typing import Optional, List
import torch
import httpx
from sklearn.metrics.pairwise import cosine_similarity
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict
from fastapi.responses import JSONResponse
import uvicorn

# Import fusion modules
from fusion_detector import FusionDetector
from fusion_embedder import FusionEmbedder

ML_SERVICE_URL = os.getenv("ML_SERVICE_URL", "http://localhost:5000")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5005")

device = torch.device('cpu')


class FaceDatabase:
    """In-memory face embedding database."""

    def __init__(self):
        self.embeddings = []
        self.names = []

    def add(self, embedding: np.ndarray, name: str):
        self.embeddings.append(embedding)
        self.names.append(name)

    def add_multiple(self, embeddings: List[np.ndarray], names: List[str]):
        for emb, name in zip(embeddings, names):
            self.add(emb, name)

    def find(self, embedding: np.ndarray, threshold: float = 0.5):
        if not self.embeddings:
            return None, 0.0

        embeddings = np.array(self.embeddings)
        embedding = embedding.reshape(1, -1)
        similarities = cosine_similarity(embedding, embeddings)
        best_idx = np.argmax(similarities)
        best_score = similarities[0][best_idx]

        if best_score < threshold:
            return None, float(best_score)

        return self.names[best_idx], float(best_score)

    def find_all(self, embeddings: List[np.ndarray], threshold: float = 0.5):
        """Find matches for multiple embeddings."""
        results = []
        for embedding in embeddings:
            name, confidence = self.find(embedding, threshold)
            results.append({"name": name, "confidence": confidence})
        return results

    def clear(self):
        self.embeddings = []
        self.names = []

    def load_from_mongodb(self, users):
        """Load embeddings from MongoDB users list."""
        for user in users:
            if user.get('embedding') and user.get('name'):
                embedding = np.array(user['embedding'])
                name = user['name']
                self.embeddings.append(embedding)
                self.names.append(name)


# Initialize fusion models
print("[INFO] Initializing fusion detector and embedder...")
detector = FusionDetector()
embedder = FusionEmbedder()
face_db = FaceDatabase()
print("[INFO] Fusion models initialized successfully")


async def load_faces_from_backend():
    """Load all registered faces from MongoDB via backend."""
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(f"{BACKEND_URL}/api/users/all")
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('users'):
                    face_db.load_from_mongodb(data['users'])
                    print(f"[INFO] Loaded {len(face_db.names)} faces from database")
                else:
                    print(f"[INFO] No users found in database")
            else:
                print(f"[WARN] Failed to fetch users: {response.status_code}")
    except Exception as e:
        print(f"[WARN] Could not load faces from backend: {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await load_faces_from_backend()
    yield


app = FastAPI(title="SmartVision ML Service", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={
            "detail": str(exc),
            "traceback": traceback.format_exc()
        }
    )


app.add_exception_handler(Exception, global_exception_handler)


def extract_face_region(image: np.ndarray, box: list, size=(160, 160)):
    """Extract and preprocess face region."""
    x1, y1, x2, y2 = box
    face = image[y1:y2, x1:x2]
    if face.size == 0:
        return None
    face = cv2.resize(face, size)
    return face


def get_embedding(image: np.ndarray, box: list) -> Optional[np.ndarray]:
    """Get fused face embedding from detected face."""
    face = extract_face_region(image, box)
    if face is None:
        return None
    return embedder.get_embedding(face)


def get_embeddings_batch(image: np.ndarray, boxes: List[list]) -> List[Optional[np.ndarray]]:
    """Get embeddings for multiple faces."""
    embeddings = []
    for box in boxes:
        emb = get_embedding(image, box)
        embeddings.append(emb)
    return embeddings


class RegisterResponse(BaseModel):
    success: bool
    name: str
    embedding: Optional[List[float]] = None
    embedding_dim: int
    message: str
    embeddings: Optional[List[List[float]]] = None
    names: Optional[List[str]] = None


class RecognizeResponse(BaseModel):
    success: bool
    name: Optional[str]
    confidence: float
    detected: bool
    message: str


class FaceResult(BaseModel):
    box: List[int]
    name: Optional[str]
    confidence: float


class RecognizeAllResponse(BaseModel):
    success: bool
    faces: List[FaceResult]
    count: int
    message: str


class DetectFacesResponse(BaseModel):
    success: bool
    faces: List[FaceResult]
    count: int
    message: str


class HealthResponse(BaseModel):
    status: str
    ml_model_loaded: bool
    database_size: int


@app.get("/", response_model=HealthResponse)
async def health():
    return {
        "status": "healthy",
        "ml_model_loaded": True,
        "database_size": len(face_db.names)
    }


@app.post("/register", response_model=RegisterResponse)
async def register(file: UploadFile = File(...), name: str = ""):
    """Register a face with a name (single face)."""
    if not name or len(name.strip()) == 0:
        raise HTTPException(status_code=400, detail="Name is required")

    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(status_code=400, detail="Could not decode image")

    detection = detector.detect_single(image)
    if detection is None:
        raise HTTPException(status_code=400, detail="No face detected in image")

    embedding = get_embedding(image, detection["box"])
    if embedding is None:
        raise HTTPException(status_code=400, detail="Could not extract face embedding")

    face_db.add(embedding, name.strip())
    return {
        "success": True,
        "name": name.strip(),
        "embedding": embedding.tolist(),
        "embedding_dim": len(embedding),
        "message": f"Successfully registered {name.strip()}"
    }


@app.post("/register-multiple", response_model=RegisterResponse)
async def register_multiple(file: UploadFile = File(...), name: str = ""):
    """Register multiple faces from a single image with a base name."""
    if not name or len(name.strip()) == 0:
        raise HTTPException(status_code=400, detail="Name is required")

    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(status_code=400, detail="Could not decode image")

    detections = detector.detect(image)
    if not detections:
        raise HTTPException(status_code=400, detail="No face detected in image")

    embeddings = get_embeddings_batch(image, [d["box"] for d in detections])

    valid_count = 0
    saved_embeddings = []
    saved_names = []
    for i, emb in enumerate(embeddings):
        if emb is not None:
            face_name = f"{name.strip()}_{i+1}"
            face_db.add(emb, face_name)
            saved_embeddings.append(emb.tolist())
            saved_names.append(face_name)
            valid_count += 1

    return {
        "success": True,
        "name": name.strip(),
        "embedding_dim": valid_count, # keep for backward compatibility
        "embeddings": saved_embeddings,
        "names": saved_names,
        "message": f"Successfully registered {valid_count} faces for {name.strip()}"
    }


@app.post("/recognize", response_model=RecognizeResponse)
async def recognize(file: UploadFile = File(...)):
    """Recognize a single face from uploaded image."""
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(status_code=400, detail="Could not decode image")

    detection = detector.detect_single(image)
    if detection is None:
        return {
            "success": True,
            "name": None,
            "confidence": 0.0,
            "detected": False,
            "message": "No face detected in image"
        }

    embedding = get_embedding(image, detection["box"])
    if embedding is None:
        return {
            "success": True,
            "name": None,
            "confidence": 0.0,
            "detected": True,
            "message": "Could not extract face embedding"
        }

    name, confidence = face_db.find(embedding)
    return {
        "success": True,
        "name": name,
        "confidence": confidence,
        "detected": True,
        "message": f"Recognized as {name}" if name else "Unknown face"
    }


@app.post("/recognize-all", response_model=RecognizeAllResponse)
async def recognize_all(file: UploadFile = File(...)):
    """Recognize all faces in an uploaded image."""
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(status_code=400, detail="Could not decode image")

    detections = detector.detect(image)
    if not detections:
        return {
            "success": True,
            "faces": [],
            "count": 0,
            "message": "No face detected in image"
        }

    embeddings = get_embeddings_batch(image, [d["box"] for d in detections])
    matches = face_db.find_all([e for e in embeddings if e is not None])

    faces = []
    matches_idx = 0
    emb_idx = 0
    for detection in detections:
        if embeddings[emb_idx] is not None:
            match = matches[matches_idx]
            matches_idx += 1
            faces.append(FaceResult(
                box=detection["box"],
                name=match["name"],
                confidence=match["confidence"]
            ))
        else:
            faces.append(FaceResult(
                box=detection["box"],
                name=None,
                confidence=detection["confidence"]
            ))
        emb_idx += 1

    return {
        "success": True,
        "faces": faces,
        "count": len(faces),
        "message": f"Detected {len(faces)} faces"
    }


@app.post("/detect-faces", response_model=DetectFacesResponse)
async def detect_faces(file: UploadFile = File(...)):
    """Fast face detection with recognition (for real-time processing)."""
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(status_code=400, detail="Could not decode image")

    detections = detector.detect(image)
    if not detections:
        return {
            "success": True,
            "faces": [],
            "count": 0,
            "message": "No face detected"
        }

    embeddings = get_embeddings_batch(image, [d["box"] for d in detections])
    matches = face_db.find_all([e for e in embeddings if e is not None])

    faces = []
    matches_idx = 0
    emb_idx = 0
    for d in detections:
        if embeddings[emb_idx] is not None:
            match = matches[matches_idx]
            matches_idx += 1
            faces.append(FaceResult(
                box=d["box"],
                name=match["name"],
                confidence=match["confidence"]
            ))
        else:
            faces.append(FaceResult(
                box=d["box"],
                name=None,
                confidence=d["confidence"]
            ))
        emb_idx += 1

    return {
        "success": True,
        "faces": faces,
        "count": len(faces),
        "message": f"Detected {len(faces)} faces"
    }


@app.delete("/clear")
async def clear_database():
    """Clear all registered faces from ML service and MongoDB."""
    face_db.clear()
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            await client.delete(f"{BACKEND_URL}/api/users/clear")
    except Exception as e:
        print(f"[WARN] Could not clear MongoDB: {e}")
    return {"success": True, "message": "Database cleared"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False, access_log=False)