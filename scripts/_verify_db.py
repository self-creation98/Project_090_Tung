import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()
url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_SERVICE_KEY")
supabase: Client = create_client(url, key)

tables = ["employees", "checklist_items", "sentiment_logs", "unanswered_questions"]

print("--- COUNT RECORDS ---")
for t in tables:
    res = supabase.table(t).select("id", count="exact").execute()
    print(f"{t}: {res.count}")

print("\n--- AUTH LINKING VERIFICATION ---")
res = supabase.table("employees").select("id, full_name, personal_email, email").execute()
emps = res.data

users = supabase.auth.admin.list_users()
auth_ids = {u.id: u.email for u in users}

linked_count = 0
for e in emps:
    if e['id'] in auth_ids:
        print(f"Matched: {e['full_name']} | emp.id = auth.id = {e['id']}")
        linked_count += 1
print(f"Total linked users: {linked_count}")

print("\n--- MAIN CHARACTER VERIFICATION ---")
an = [e for e in emps if "An" in e['full_name']][0]
print(f"An info: id={an['id']} full_name={an['full_name']}")

an_db = supabase.table("employees").select("*").eq("id", an['id']).execute().data[0]
print(f"Health score: {an_db['health_score']}")

items = supabase.table("checklist_items").select("title, status").eq("employee_id", an['id']).eq("status", "qua_han").execute().data
print(f"Overdue items ({len(items)}): {[i['title'] for i in items]}")

sentiments = supabase.table("sentiment_logs").select("sentiment, confidence").eq("employee_id", an['id']).order("created_at").execute().data
print(f"Sentiment logs ({len(sentiments)}):")
for s in sentiments:
    print(f"  - {s['sentiment']} ({s['confidence']})")

