import fitz  # PyMuPDF
import docx
import requests
from bs4 import BeautifulSoup

def load_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF bytes"""
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    return text.strip()

def load_docx(file_bytes: bytes) -> str:
    """Extract text from DOCX bytes"""
    import io
    doc = docx.Document(io.BytesIO(file_bytes))
    text = "\n".join([para.text for para in doc.paragraphs if para.text.strip()])
    return text.strip()

def load_url(url: str) -> str:
    """Scrape text from a URL"""
    response = requests.get(url, timeout=10)
    soup = BeautifulSoup(response.text, "html.parser")
    # Remove script and style tags
    for tag in soup(["script", "style", "nav", "footer"]):
        tag.decompose()
    text = soup.get_text(separator="\n")
    # Clean up extra whitespace
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    return "\n".join(lines)

def load_plain_text(text: str) -> str:
    """Just return plain text as-is"""
    return text.strip()