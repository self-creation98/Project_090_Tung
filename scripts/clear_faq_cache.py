import chromadb
from chromadb.config import Settings
import os

db_path = r"C:\Users\newch\Documents\A20-App-090\src\backend\rag\chroma_db"
print(f"Connecting to ChromaDB at {db_path}")

client = chromadb.PersistentClient(
    path=db_path,
    settings=Settings(anonymized_telemetry=False)
)

try:
    client.delete_collection("faq_cache")
    print("Successfully deleted 'faq_cache' collection.")
except Exception as e:
    print(f"Error or collection does not exist: {e}")
