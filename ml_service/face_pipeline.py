import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


class FaceRecognitionPipeline:
    """Face detection and recognition pipeline."""

    def __init__(self):
        self.embeddings_db = []

    def register_embedding(self, embedding: np.ndarray, name: str):
        """Register a new face embedding."""
        self.embeddings_db.append({
            "embedding": embedding,
            "name": name
        })

    def recognize(self, embedding: np.ndarray, threshold: float = 0.5):
        """Recognize a face from embeddings database."""
        if not self.embeddings_db:
            return None, 0.0

        embeddings = [e["embedding"] for e in self.embeddings_db]
        names = [e["name"] for e in self.embeddings_db]

        embedding = embedding.reshape(1, -1)
        embeddings = np.array(embeddings)
        similarities = cosine_similarity(embedding, embeddings)
        best_idx = np.argmax(similarities)
        best_score = similarities[0][best_idx]

        if best_score < threshold:
            return None, float(best_score)

        return names[best_idx], float(best_score)

    def clear_database(self):
        """Clear all registered embeddings."""
        self.embeddings_db = []
