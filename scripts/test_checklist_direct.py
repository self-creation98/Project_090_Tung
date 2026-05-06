import asyncio
import sys
import os

# Ensure src is in pythonpath
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.backend.api.checklist import _build_checklist

async def main():
    print("=== ĐANG TEST TẠO CHECKLIST BẰNG OpenAI GPT-4o-mini ===")
    print("Role: Software Engineer, Dept: Engineering, Seniority: Senior")
    print("-" * 50)
    
    try:
        tasks = await _build_checklist(
            role="software engineer",
            department="Engineering",
            seniority="senior"
        )
        
        import json
        print(json.dumps(tasks, indent=2, ensure_ascii=False))
        print("-" * 50)
        print(f"Total tasks generated: {len(tasks)}")
        
    except Exception as e:
        print(f"Error during test: {e}")

if __name__ == "__main__":
    asyncio.run(main())
