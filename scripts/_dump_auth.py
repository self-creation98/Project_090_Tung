import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()
url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_SERVICE_KEY")
supabase: Client = create_client(url, key)

users = supabase.auth.admin.list_users()
print("Auth Emails:")
for u in users:
    print(u.email, "->", u.id)
