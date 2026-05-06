import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_SERVICE_KEY")
supabase: Client = create_client(url, key)

tables = ["employees", "checklist_items", "onboarding_plans", "sentiment_logs", "unanswered_questions", "stakeholder_tasks", "chatbot_conversations", "chatbot_messages"]

for table in tables:
    print(f"\n--- Table: {table} ---")
    try:
        # Fetch 1 row to see the keys
        res = supabase.table(table).select("*").limit(1).execute()
        if res.data:
            print(list(res.data[0].keys()))
        else:
            print("Empty table, no columns available from select")
    except Exception as e:
        print(f"Error: {e}")
