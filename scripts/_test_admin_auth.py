import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()
url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_SERVICE_KEY")
supabase: Client = create_client(url, key)

try:
    users = supabase.auth.admin.list_users()
    print("Users found:", len(users))
    if len(users) > 0:
        print("First user:", users[0].email, users[0].id)
except Exception as e:
    print("Error:", e)
