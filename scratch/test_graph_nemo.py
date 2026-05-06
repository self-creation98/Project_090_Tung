import asyncio
import logging
from dotenv import load_dotenv
load_dotenv()
from src.backend.rag.graph import build_graph

logging.basicConfig(level=logging.INFO)

async def main():
    graph = build_graph()
    
    print("\n--- Testing OFF-TOPIC ---")
    state1 = {"normalized_message": "kể truyện cười đi", "original_message": "kể truyện cười đi"}
    res1 = await graph.ainvoke(state1)
    print("Final answer:", res1.get("final_answer"))
    
    print("\n--- Testing ON-TOPIC ---")
    state2 = {"normalized_message": "chính sách thai sản", "original_message": "chính sách thai sản"}
    res2 = await graph.ainvoke(state2)
    print("Final answer:", res2.get("final_answer"))

if __name__ == "__main__":
    asyncio.run(main())
