import os
import json
import math
import hashlib
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

KB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "processed", "maintenance_knowledge_base.json")

class RAGEngine:
    def __init__(self):
        self.chroma_client = None
        self.collection = None
        self.documents: List[Dict[str, Any]] = []
        self._init_kb()
        self._init_chroma()

    def _init_kb(self):
        if os.path.exists(KB_PATH):
            try:
                with open(KB_PATH, "r") as f:
                    self.documents = json.load(f)
            except Exception as e:
                logger.error(f"Error loading maintenance knowledge base: {e}")
                self.documents = []

    def _init_chroma(self):
        try:
            import chromadb
            from chromadb.api.types import EmbeddingFunction

            class IndustrialEmbeddingFunction(EmbeddingFunction):
                def __init__(self, dim: int = 64):
                    self.dim = dim

                def __call__(self, input: List[str]) -> List[List[float]]:
                    embeddings = []
                    for text in input:
                        words = text.lower().replace(":", " ").replace("-", " ").split()
                        vec = [0.0] * self.dim
                        for w in words:
                            h = int(hashlib.md5(w.encode("utf-8")).hexdigest(), 16)
                            idx = h % self.dim
                            sign = 1.0 if (h // self.dim) % 2 == 0 else -1.0
                            vec[idx] += sign

                        norm = math.sqrt(sum(x * x for x in vec)) or 1.0
                        embeddings.append([x / norm for x in vec])
                    return embeddings

            self.chroma_client = chromadb.Client()
            embedding_fn = IndustrialEmbeddingFunction(dim=64)
            self.collection = self.chroma_client.get_or_create_collection(
                name="maintenance_sops",
                embedding_function=embedding_fn
            )

            ids = []
            docs = []
            metadatas = []

            for doc in self.documents:
                doc_id = doc.get("ticket_id") or f"doc_{len(ids)}"
                content = f"Error Code: {doc.get('error_code')} | Station: {doc.get('station_id')} | Category: {doc.get('root_cause_category')} | SOP: {doc.get('resolution_sop')} | Notes: {doc.get('resolution_notes')}"
                ids.append(doc_id)
                docs.append(content)
                metadatas.append({
                    "ticket_id": doc_id,
                    "error_code": doc.get("error_code", ""),
                    "station_id": doc.get("station_id", "")
                })

            if ids:
                self.collection.upsert(
                    ids=ids,
                    documents=docs,
                    metadatas=metadatas
                )
            logger.info(f"ChromaDB seeded with {len(ids)} SOP documents successfully.")
        except Exception as e:
            logger.warning(f"ChromaDB vector initialization fallback: {e}")
            self.collection = None

    def query(self, prompt: str, n_results: int = 2) -> List[Dict[str, Any]]:
        """Retrieve relevant SOPs and past failure records via vector similarity"""
        results = []

        if self.collection:
            try:
                query_res = self.collection.query(
                    query_texts=[prompt],
                    n_results=min(n_results, len(self.documents))
                )
                if query_res and query_res.get("documents") and query_res["documents"][0]:
                    for idx, doc_text in enumerate(query_res["documents"][0]):
                        meta = query_res["metadatas"][0][idx] if query_res.get("metadatas") else {}
                        results.append({
                            "content": doc_text,
                            "metadata": meta,
                            "ticket_id": meta.get("ticket_id", "")
                        })
                    return results
            except Exception as e:
                logger.warning(f"ChromaDB query fallback: {e}")

        # Lexical matching fallback
        query_words = set(prompt.lower().split())
        scored = []
        for doc in self.documents:
            text = f"{doc.get('error_code', '')} {doc.get('station_id', '')} {doc.get('root_cause_category', '')} {doc.get('resolution_sop', '')}".lower()
            overlap = sum(1 for w in query_words if w in text)
            scored.append((overlap, doc))

        scored.sort(key=lambda x: x[0], reverse=True)
        for _, doc in scored[:n_results]:
            content = f"Error Code: {doc.get('error_code')} | Station: {doc.get('station_id')} | Category: {doc.get('root_cause_category')} | SOP: {doc.get('resolution_sop')}"
            results.append({
                "content": content,
                "metadata": {"ticket_id": doc.get("ticket_id"), "error_code": doc.get("error_code")},
                "ticket_id": doc.get("ticket_id")
            })

        return results

# Singleton instance
rag_engine = RAGEngine()
