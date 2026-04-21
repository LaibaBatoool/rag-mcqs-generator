from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from rag.loader import load_pdf, load_docx, load_url, load_plain_text
from rag.chunker import chunk_text
from rag.embedder import store_chunks
from rag.generator import generate_mcqs

app = FastAPI(title="RAG MCQ Generator")

# Allow React frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev server
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Route 1: Upload Document ─────────────────────────────
@app.post("/upload")
async def upload_document(
    file: Optional[UploadFile] = File(None),
    text: Optional[str] = Form(None),
    url: Optional[str] = Form(None),
):
    """Accept PDF/DOCX file, plain text, or URL and store in vector DB"""
    
    raw_text = ""

    if file and file.filename:
        content = await file.read()
        filename = file.filename.lower()
        if filename.endswith(".pdf"):
            raw_text = load_pdf(content)
        elif filename.endswith(".docx"):
            raw_text = load_docx(content)
        else:
            raise HTTPException(status_code=400, detail="Only PDF and DOCX supported")

    elif url and url.startswith("http"):   # ← ignore placeholder "string"
        raw_text = load_url(url)

    elif text and len(text.strip()) > 10:  # ← ignore empty/placeholder text
        raw_text = load_plain_text(text)

    else:
        raise HTTPException(status_code=400, detail="No input provided")

    if not raw_text:
        raise HTTPException(status_code=400, detail="Could not extract text")

    # Chunk and store in ChromaDB
    chunks = chunk_text(raw_text)
    store_chunks(chunks)

    return {
        "message": "Document processed successfully",
        "chunks_stored": len(chunks)
    }


# ─── Route 2: Generate MCQs ───────────────────────────────
class MCQRequest(BaseModel):
    topic: str
    num_questions: int = 5
    difficulty: str = "medium"   # easy / medium / hard

@app.post("/generate")
async def generate(request: MCQRequest):
    """Generate MCQs from stored document"""
    try:
        mcqs = generate_mcqs(
            topic=request.topic,
            num_questions=request.num_questions,
            difficulty=request.difficulty
        )
        return {"mcqs": mcqs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Health Check ─────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "MCQ Generator API is running"}