import logging
from contextlib import asynccontextmanager
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from rag_system import ask_rag, ensure_knowledge_base, reload_knowledge_base


logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        chunk_count = ensure_knowledge_base()
        logger.info("Portfolio RAG knowledge base ready with %d chunks.", chunk_count)
    except Exception:
        logger.exception("Failed to preload portfolio knowledge base on startup.")
    yield


app = FastAPI(title="Abhishek Portfolio RAG API", lifespan=lifespan)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class QuestionRequest(BaseModel):
    question: str
    history: list[ChatMessage] = Field(default_factory=list)


@app.get("/health")
def health() -> dict[str, object]:
    chunk_count = ensure_knowledge_base()
    return {"status": "ok", "chunks": chunk_count}


@app.post("/reload")
def reload_kb() -> dict[str, object]:
    chunk_count = reload_knowledge_base()
    return {"status": "reloaded", "chunks": chunk_count}


@app.post("/ask")
def ask(request: QuestionRequest) -> dict[str, str]:
    question = request.question.strip()

    if not question:
        raise HTTPException(status_code=400, detail="A question is required.")

    history_payload = [
        {"role": item.role, "content": item.content}
        for item in request.history
    ]

    try:
        return {"answer": ask_rag(question, history=history_payload)}
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except Exception as error:
        logger.exception("RAG request failed")
        raise HTTPException(
            status_code=500,
            detail=f"RAG backend error: {error}",
        ) from error
