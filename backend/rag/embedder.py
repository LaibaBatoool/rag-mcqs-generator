import chromadb
from langchain_huggingface import HuggingFaceEmbeddings

# Free local embedding model (downloads once, ~90MB)
embedding_model = HuggingFaceEmbeddings(
    model_name="all-MiniLM-L6-v2"
)

# In-memory ChromaDB client (no setup needed)
chroma_client = chromadb.Client()

def store_chunks(chunks: list[str], collection_name: str = "mcq_docs"):
    """Embed chunks and store in ChromaDB"""
    
    # Delete old collection if exists (fresh upload)
    try:
        chroma_client.delete_collection(collection_name)
    except:
        pass

    collection = chroma_client.create_collection(collection_name)

    # Generate embeddings
    embeddings = embedding_model.embed_documents(chunks)

    # Store in ChromaDB
    collection.add(
        documents=chunks,
        embeddings=embeddings,
        ids=[f"chunk_{i}" for i in range(len(chunks))]
    )
    
    return collection

def get_collection(collection_name: str = "mcq_docs"):
    """Retrieve existing collection"""
    return chroma_client.get_collection(collection_name)