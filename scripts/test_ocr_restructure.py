#!/usr/bin/env python3
import sys
import os
import argparse
from pathlib import Path

# Add project root to sys.path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from scripts.hr_pipeline import load_documents_from_path, restructure_with_llm

def main():
    parser = argparse.ArgumentParser(description="Test OCR and LLM restructuring output")
    parser.add_argument("--file_path", type=str, help="Path to the PDF or image file to test")
    parser.add_argument("--force-llm", action="store_true", help="Force LLM restructuring even if heuristics skip it")
    parser.add_argument("--limit", type=int, default=None, help="Limit input text to first N characters before restructuring")
    parser.add_argument("--output", type=str, help="Save the restructured output to this file")
    args = parser.parse_args()

    file_path = Path(args.file_path)
    if not file_path.exists():
        print(f"Error: File not found: {file_path}")
        sys.exit(1)

    print(f"--- Processing File: {file_path.name} ---")
    
    docs = load_documents_from_path(file_path)
    
    if args.force_llm and docs:
        print(f"--- Forcing LLM Restructuring... ---")
        for doc in docs:
            text_to_process = doc.page_content
            if args.limit:
                text_to_process = text_to_process[:args.limit]
                print(f"--- Limiting input to {args.limit} characters ---")
            doc.page_content = restructure_with_llm(text_to_process, file_path.name)
    
    if not docs:
        print("No documents extracted or restructured.")
        return

    print("\n" + "="*80)
    print("RESTRICTED OUTPUT (CLEAN MARKDOWN)")
    print("="*80 + "\n")
    
    for i, doc in enumerate(docs):
        if len(docs) > 1:
            print(f"--- Document Page/Part {i+1} ---")
        print(doc.page_content)
        print("\n" + "-"*40 + "\n")

    if args.output:
        output_path = Path(args.output)
        with open(output_path, "w", encoding="utf-8") as f:
            for i, doc in enumerate(docs):
                if len(docs) > 1:
                    f.write(f"--- Document Page/Part {i+1} ---\n\n")
                f.write(doc.page_content)
                f.write("\n\n" + "-"*40 + "\n\n")
        print(f"✅ Output saved to: {output_path}")

if __name__ == "__main__":
    main()
