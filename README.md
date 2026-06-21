# RAG-Based MCQ Generator
`An AI-powered quiz generator that uses Retrieval Augmented Generation (RAG) to create smart Multiple Choice Questions from your own documents — PDFs, DOCX files, URLs, or plain text.`

`Built with FastAPI · React · LangChain · ChromaDB · Groq LLM`

# Features

Multiple Input Types — Upload PDF, DOCX, paste plain text, or enter a URL

RAG Pipeline — Retrieves only the most relevant chunks before generating questions

Powered by Groq — Fast inference using llama-3.3-70b-versatile

Semantic Search — HuggingFace embeddings + ChromaDB vector store

Per-Question Timer — 30-second countdown with color-coded urgency

Progress Tracker — Visual progress bar across questions

Instant Answer Reveal — Color-coded correct/incorrect feedback with explanations

Score Summary — Final score card with performance message

Export as PDF — Download your full quiz with answers and explanations

Quiz History — Last 10 quizzes saved in localStorage with re-download option


# Tech Stack

# Frontend

React 18 (UI framework)

Tailwind CSS v3 (Styling)

Vite (Build tool)

Axios (API calls)

jsPDF (PDF export)

# Backend

FastAPI (REST API framework)

LangChain (RAG orchestration)

ChromaDB (Vector store)

HuggingFace(all-MiniLM-L6-v2) (Text embeddings)

Groq API (LLM inference)

PyMuPDF (PDF parsing)

python-docx (DOCX parsing)

BeautifulSoup (URL/web scraping)


# Environment Variables

Backend (backend/.env)

GROQ_API_KEY=your_groq_api_key_here

# Screenshots

Upload Section — supports PDF, DOCX, URL and plain text
<img width="995" height="897" alt="image" src="https://github.com/user-attachments/assets/3e0c5da4-8cde-422e-a24e-e6065e22e5ad" />

MCQ Quiz — with timer, progress bar and answer reveal
<img width="827" height="893" alt="image" src="https://github.com/user-attachments/assets/941b9a79-7b36-440f-92c1-45c021b5910c" />

Quiz History — past quizzes with scores and PDF re-download
<img width="881" height="416" alt="image" src="https://github.com/user-attachments/assets/b503b123-ca98-4979-a4f2-39a70f360d7f" />

# API Endpoints

POST/uploadUpload document (PDF/DOCX/URL/text)

POST/generateGenerate MCQs from stored document


