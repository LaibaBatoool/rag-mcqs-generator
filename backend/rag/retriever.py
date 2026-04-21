from rag.embedder import embedding_model, get_collection

def retrieve_relevant_chunks(query: str, n_results: int = 5) -> str:
    """
    Embed the query and find the most similar chunks.
    Returns them as a single context string.
    """
    collection = get_collection()
    
    # Embed the query
    query_embedding = embedding_model.embed_query(query)
    
    # Search ChromaDB
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results
    )
    
    # Join the retrieved chunks into one context block
    chunks = results["documents"][0]
    context = "\n\n".join(chunks)
    return context