import asyncio
import os
from dotenv import load_dotenv
load_dotenv()
from nemoguardrails import LLMRails, RailsConfig
config_path = os.path.join("src", "backend", "rag", "guardrails_config")
rails_config = RailsConfig.from_path(config_path)
guardrails = LLMRails(rails_config)

async def main():
    q1 = "Thời tiết hôm nay thế nào?"
    r1 = await guardrails.generate_async(messages=[{"role": "user", "content": q1}])
    print(f"Off-topic:\n{r1}")
    
    q2 = "Chính sách thai sản của công ty như thế nào?"
    r2 = await guardrails.generate_async(messages=[{"role": "user", "content": q2}])
    print(f"\nOn-topic:\n{r2}")

    q3 = "1 cộng 1 bằng bao nhiêu?"
    r3 = await guardrails.generate_async(messages=[{"role": "user", "content": q3}])
    print(f"\nMath (Off-topic):\n{r3}")

asyncio.run(main())
