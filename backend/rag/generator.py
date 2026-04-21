import os
import json
from groq import Groq
from dotenv import load_dotenv
from rag.retriever import retrieve_relevant_chunks

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def generate_mcqs(topic: str, num_questions: int = 5, difficulty: str = "medium") -> list[dict]:
    """
    Retrieve relevant context then generate MCQs using Groq LLM.
    Returns a list of MCQ dicts.
    """
    
    # Step 1: Retrieve relevant chunks from vector store
    context = retrieve_relevant_chunks(query=topic, n_results=5)
    
    # Step 2: Build the prompt
    prompt = f"""
You are an expert MCQ generator. Based ONLY on the context below, generate {num_questions} multiple choice questions.

Difficulty level: {difficulty}

Context:
{context}

Rules:
- Each question must have exactly 4 options (A, B, C, D)
- Only one correct answer per question
- Base questions strictly on the provided context
- Return ONLY a valid JSON array, no extra text

Format:
[
  {{
    "question": "Question text here?",
    "options": {{
      "A": "Option A",
      "B": "Option B", 
      "C": "Option C",
      "D": "Option D"
    }},
    "correct_answer": "A",
    "explanation": "Brief explanation of why this is correct"
  }}
]
"""

    # Step 3: Call Groq API
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",   # Free model on Groq
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3           # Lower = more factual
    )
    
    raw = response.choices[0].message.content.strip()
    
    # Step 4: Parse JSON safely
    # Strip markdown code fences if present
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    
    mcqs = json.loads(raw.strip())
    return mcqs