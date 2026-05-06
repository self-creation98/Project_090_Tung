import os
import json
import glob
from pathlib import Path

def parse_markdown(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    filename = os.path.basename(filepath)
    doc_id = filename.replace('.md', '')
    
    # Try to extract a title from the first heading
    title = doc_id
    lines = content.split('\n')
    for line in lines:
        if line.startswith('# '):
            title = line.replace('# ', '').strip()
            break
            
    # Simple category parsing
    category = "policy"
    if "it" in doc_id.lower() or "vpn" in doc_id.lower() or "thiet-bi" in doc_id.lower():
        category = "it_support"
    elif "cap-bac" in doc_id.lower() or "nhan-su" in doc_id.lower() or "danh-gia" in doc_id.lower() or "thang-tien" in doc_id.lower():
        category = "hr"
        
    return {
        "id": doc_id,
        "title": title,
        "category": category,
        "content": content.strip()
    }

def main():
    handbook_dir = r"C:\Users\newch\Documents\A20-App-090\data\handbook"
    docs_json_path = r"C:\Users\newch\Documents\A20-App-090\src\backend\rag\docs\documents.json"
    
    md_files = glob.glob(os.path.join(handbook_dir, "*.md"))
    print(f"Found {len(md_files)} markdown files in {handbook_dir}")
    
    documents = []
    for md_file in md_files:
        doc = parse_markdown(md_file)
        documents.append(doc)
        
    with open(docs_json_path, 'w', encoding='utf-8') as f:
        json.dump(documents, f, ensure_ascii=False, indent=2)
        
    print(f"Successfully wrote {len(documents)} documents to {docs_json_path}")
    print("Now run 'python scripts/ingest_documents.py --force' to ingest them into ChromaDB")

if __name__ == "__main__":
    main()
