<div align="center">
  <img src="https://img.icons8.com/color/150/000000/facial-recognition-scan.png" alt="SmartVision Logo" width="100"/>
  <h1>SmartVision Enterprise</h1>
  <p><strong>Next-Generation Biometric Security & Digital Vault</strong></p>
  
  <p>
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
    <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-404D59?style=for-the-badge" alt="Express.js" />
    <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=FastAPI&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=PyTorch&logoColor=white" alt="PyTorch" />
  </p>
</div>

<br />

Welcome to **SmartVision**, an enterprise-grade face recognition system built with a robust **MERN stack** and powered by a state-of-the-art **Python ML microservice**. Designed with the **"Digital Vault"** aesthetic, SmartVision delivers high-performance, real-time biometric tracking with stunning glassmorphic UI.

---

## ✨ Key Features
- **High-Precision ML Pipeline**: Fuses **YOLOv8** and **RetinaFace** for lightning-fast detection, paired with **ArcFace** for highly accurate biometric embedding.
- **Microservices Architecture**: decoupled Node.js/Express backend and FastAPI Python ML service.
- **Enterprise UI**: "Digital Vault" design system featuring glassmorphic components, fluid animations, and a rich dark mode.
- **Real-time Recognition**: Processes webcam streams directly from the browser with low-latency similarity matching.
- **Persistent Biometric Data**: Stores face embeddings in an in-memory database on the ML service, backed by MongoDB for user metadata.

---

## 🏗 Architecture Overview

```mermaid
graph LR
    A[Frontend React/Vite] -->|REST / Webcam Stream| B(Node/Express Backend)
    B -->|User Metadata| D[(MongoDB)]
    B -->|Images/Embeddings| C(FastAPI ML Service)
    C -->|Biometric Match| B
```

## 📁 Project Structure

```text
SmartVision/
├── frontend/          # React + Vite + Tailwind CSS UI
├── backend/          # Node.js + Express + Mongoose
├── ml_service/       # Python FastAPI + PyTorch + ONNX Runtime
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB (local or Atlas)
- Webcam access (HTTPS required in production browsers)

### 1. ML Service (Port 8000)
Initializes the heavy ML models (YOLOv8, RetinaFace, ArcFace) into memory.

```bash
cd SmartVision/ml_service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

### 2. Backend API (Port 5000)
Connects to MongoDB and routes traffic between the UI and ML service.

```bash
cd SmartVision/backend
npm install
npm run dev
```

**Environment Variables** (`backend/.env`):
```env
MONGODB_URI=mongodb://localhost:27017/smartvision
PORT=5000
ML_SERVICE_URL=http://localhost:8000
```

### 3. Frontend Application (Port 3000)
Serves the "Digital Vault" web application.

```bash
cd SmartVision/frontend
npm install
npm run dev
```

Open your browser to `http://localhost:3000`.

---

## 🧠 Machine Learning Pipeline

Our multi-stage fusion pipeline guarantees maximum accuracy and robustness:

1. **Detection (Fusion)**: Uses a hybrid approach combining **YOLOv8** and **RetinaFace** to accurately locate faces even under poor lighting or heavy occlusion.
2. **Recognition**: Uses **ArcFace (ONNX)** to extract deep biometric embeddings (features).
3. **Matching**: Performs Cosine Similarity vector matching with a configurable threshold against the in-memory registered faces database.

---

## 🌐 API Reference

### Backend Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/register` | Register a new user face |
| `POST` | `/api/recognize` | Identify a face against the database |
| `GET`  | `/api/users`    | Retrieve all registered users |
| `GET`  | `/api/health`   | System health check |

### ML Service Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/register` | Extract and store embedding |
| `POST` | `/recognize`| Compare face against embeddings |
| `DELETE`| `/clear`    | Clear the embedding database |

---

## 💡 Production Notes

- **Memory Management**: The ML service loads large ONNX models into memory. Ensure sufficient RAM (4GB+ recommended for the ML microservice).
- **Caching**: The current system uses an in-memory database for face embeddings. For a production deployment across multiple workers, consider migrating this to **Redis**.
- **Security**: The frontend webcam API strictly requires HTTPS on modern browsers (except `localhost`). Configure SSL certificates for deployment.

<br/>