#!/usr/bin/env python3
"""
hr_pipeline.py — End-to-end data ingestion pipeline for HR.
This script reads raw documents (.json, .pdf, .docx, .txt, .md, .png, .jpg, .jpeg),
cleans them, optionally restructures OCR output via LLM,
splits them using SemanticChunker,
and adds them to the ChromaDB vector database.
"""

import argparse
import json
import logging
import re
import sys
import os
from pathlib import Path
import unicodedata

# ── Project root on sys.path ──────────────────────────────────────────────────
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

# ── Load env vars ─────────────────────────────────────────────────────────────
from dotenv import load_dotenv
load_dotenv(ROOT / ".env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
)
logger = logging.getLogger("hr_pipeline")

from src.backend.rag.chroma_store import ChromaVectorStore, DOCUMENTS_PATH
from langchain_community.document_loaders import PyPDFLoader, TextLoader, Docx2txtLoader
from langchain_core.documents import Document
from langchain_experimental.text_splitter import SemanticChunker
from langchain_openai import OpenAIEmbeddings
from openai import OpenAI

# ── LLM-based OCR text restructuring ─────────────────────────────────────────

_LLM_RESTRUCTURE_PROMPT = """
You are a document formatting specialist. You receive raw text extracted from
a scanned document via OCR. The text is messy: lines may be broken in the
wrong places, headings are not marked, tables are flattened, and there is no
clear section structure.

Your task:
1. Reconstruct the original document structure as faithfully as possible.
2. Output clean **Markdown** with:
   - Proper headings (##, ###) for each logical section.
   - Bullet/numbered lists where the original had them.
   - Tables in Markdown table syntax if tabular data is detected.
   - Paragraphs separated by blank lines.
3. Fix obvious OCR typos only when you are very confident.
4. Do NOT add information that is not in the original text.
5. Do NOT summarize — keep ALL original content.
6. Preserve the original language of the document (Vietnamese, English, etc.).

Raw OCR text:
---
{raw_text}
---

Restructured Markdown:
""".strip()


def restructure_with_llm(raw_text: str, source_name: str = "") -> str:
    """
    Send raw OCR text to OpenAI to restructure into clean Markdown
    that is optimised for downstream semantic chunking.

    Falls back to the original text if the API call fails.
    """
    if not raw_text or len(raw_text.strip()) < 20:
        return raw_text  # too short to restructure

    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        logger.warning("OPENAI_API_KEY not set — skipping LLM restructuring")
        return raw_text

    model = os.getenv("DEFAULT_MODEL", "gpt-4o-mini")
    logger.info(f"Restructuring OCR text from '{source_name}' with {model} …")

    try:
        client = OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model=model,
            temperature=0.1,
            messages=[
                {
                    "role": "system",
                    "content": "You are a document formatting specialist. Output clean Markdown only.",
                },
                {
                    "role": "user",
                    "content": _LLM_RESTRUCTURE_PROMPT.format(raw_text=raw_text),
                },
            ],
        )
        restructured = response.choices[0].message.content.strip()
        if restructured:
            logger.info(
                f"Restructured '{source_name}': {len(raw_text)} chars → {len(restructured)} chars"
            )
            return restructured
    except Exception as e:
        logger.error(f"LLM restructuring failed for '{source_name}': {e}")

    return raw_text  # fallback

def clean_text(text: str) -> str:
    """
    Clean the input text:
    - Normalize unicode (NFC)
    - Remove zero-width spaces and control characters
    - Normalize multiple spaces and newlines
    - Strip leading/trailing whitespaces
    """
    if not text:
        return ""
    
    text = unicodedata.normalize("NFC", text)
    text = text.replace('\u200b', '').replace('\ufeff', '')
    text = re.sub(r'[ \t]+', ' ', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    
    return text.strip()

def load_documents_from_path(file_path: Path) -> list[Document]:
    """Load documents based on their extension into LangChain Document objects."""
    docs = []
    if not file_path.exists():
        logger.error(f"File not found: {file_path}")
        return docs

    ext = file_path.suffix.lower()
    
    try:
        if ext == '.json':
            with open(file_path, "r", encoding="utf-8") as f:
                raw_docs = json.load(f)
            for idx, doc in enumerate(raw_docs):
                title = doc.get("title", "")
                content = doc.get("content", "")
                category = doc.get("category", "general")
                doc_id = doc.get("id", f"json_{idx}")
                
                full_text = f"Tiêu đề: {title}\n\nNội dung: {content}"
                docs.append(Document(
                    page_content=full_text,
                    metadata={"title": title, "category": category, "source": file_path.name, "doc_id": doc_id}
                ))
                
        elif ext == '.pdf':
            try:
                loader = PyPDFLoader(str(file_path), extract_images=True)
                loaded_docs = loader.load()
            except Exception as pdf_err:
                logger.error(f"Failed to parse PDF '{file_path.name}' (corrupted or encrypted?): {pdf_err}")
                return docs

            if not loaded_docs:
                logger.warning(f"PDF '{file_path.name}' loaded but contained no pages.")
                return docs

            full_text = "\n\n".join(d.page_content for d in loaded_docs)
            # Restructure via LLM if the PDF looks like it came from a scan
            # (heuristic: very few newlines relative to length → likely OCR)
            avg_line_len = len(full_text) / max(full_text.count("\n"), 1)
            if avg_line_len > 200 or len(full_text) < 3000:
                full_text = restructure_with_llm(full_text, file_path.name)
            docs.append(Document(
                page_content=full_text,
                metadata={"title": file_path.stem, "category": "general", "source": file_path.name, "doc_id": file_path.stem}
            ))
            
        elif ext in ['.png', '.jpg', '.jpeg']:
            try:
                from rapidocr_onnxruntime import RapidOCR
                ocr = RapidOCR()
                result, _ = ocr(str(file_path))
                if result:
                    raw_text = "\n".join(res[1] for res in result)
                    # Always restructure image OCR output — it is never structured
                    full_text = restructure_with_llm(raw_text, file_path.name)
                    docs.append(Document(
                        page_content=full_text,
                        metadata={"title": file_path.stem, "category": "general", "source": file_path.name, "doc_id": file_path.stem}
                    ))
                else:
                    logger.warning(f"No text extracted from image {file_path}")
            except ImportError:
                logger.error("rapidocr_onnxruntime is required for image OCR. Install it with: pip install rapidocr-onnxruntime")
            
        elif ext == '.docx':
            loader = Docx2txtLoader(str(file_path))
            loaded_docs = loader.load()
            for d in loaded_docs:
                d.metadata.update({"title": file_path.stem, "category": "general", "source": file_path.name, "doc_id": file_path.stem})
            docs.extend(loaded_docs)
            
        elif ext in ['.txt', '.md']:
            loader = TextLoader(str(file_path), encoding="utf-8")
            loaded_docs = loader.load()
            for d in loaded_docs:
                d.metadata.update({"title": file_path.stem, "category": "general", "source": file_path.name, "doc_id": file_path.stem})
            docs.extend(loaded_docs)
            
        else:
            logger.warning(f"Unsupported file extension: {ext}. Skipping {file_path}")
            
    except Exception as e:
        logger.error(f"Failed to load {file_path}: {e}")

    return docs

def process_and_chunk_documents(input_path: Path):
    """Load, clean, and semantically chunk documents from the path."""
    all_docs = []
    
    if input_path.is_file():
        logger.info(f"Loading single file: {input_path}")
        all_docs.extend(load_documents_from_path(input_path))
    elif input_path.is_dir():
        logger.info(f"Loading files from directory: {input_path}")
        for filepath in input_path.iterdir():
            if filepath.is_file():
                all_docs.extend(load_documents_from_path(filepath))
    else:
        logger.error(f"Invalid path: {input_path}")
        return []

    if not all_docs:
        logger.warning("No documents loaded.")
        return []

    # Clean the loaded documents
    for doc in all_docs:
        doc.page_content = clean_text(doc.page_content)

    logger.info("Initializing SemanticChunker with OpenAIEmbeddings...")
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    
    # Use SemanticChunker to split documents based on semantic meaning
    text_splitter = SemanticChunker(embeddings)
    
    logger.info(f"Chunking {len(all_docs)} loaded document(s) semantically...")
    try:
        chunked_docs = text_splitter.split_documents(all_docs)
    except Exception as e:
        logger.error(f"SemanticChunker failed: {e}")
        return []
    
    processed_dicts = []
    for i, chunk in enumerate(chunked_docs):
        # Format the chunk metadata to fit ChromaVectorStore expectation
        title = chunk.metadata.get("title", "Untitled")
        category = chunk.metadata.get("category", "general")
        source = chunk.metadata.get("source", "unknown")
        doc_id = chunk.metadata.get("doc_id", f"doc_{i}")
        
        processed_dicts.append({
            "id": f"{doc_id}_chunk_{i}",
            "title": f"{title} (Phần {i+1})",
            "category": category,
            "content": chunk.page_content,
        })
            
    logger.info(f"Processed into {len(processed_dicts)} semantic chunks.")
    return processed_dicts

def main():
    parser = argparse.ArgumentParser(description="HR Data Ingestion Pipeline with Semantic Chunking")
    parser.add_argument("--force", action="store_true", help="Re-ingest all documents from scratch")
    parser.add_argument("--path", type=str, default=str(DOCUMENTS_PATH), help="File or folder path to import documents from")
    args = parser.parse_args()

    logger.info("=== Starting HR Pipeline (Semantic Chunking) ===")
    
    input_path = Path(args.path)
    cleaned_chunks = process_and_chunk_documents(input_path)
    
    if not cleaned_chunks:
        logger.error("No documents processed. Exiting.")
        sys.exit(1)
        
    logger.info("Initializing ChromaVectorStore...")
    store = ChromaVectorStore()
    
    # Ingest chunks into ChromaDB
    count = store.ingest(force=args.force, custom_documents=cleaned_chunks)
    
    if count > 0:
        logger.info(f"✅ Pipeline completed successfully. {count} chunks added to ChromaDB.")
    else:
        logger.error("❌ Ingestion failed.")
        sys.exit(1)

if __name__ == "__main__":
    main()
