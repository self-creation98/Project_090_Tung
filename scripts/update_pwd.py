import os
import sys
from dotenv import load_dotenv

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
load_dotenv()

from supabase import create_client

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

email = "phamthanhtung251098@gmail.com"
new_password = "123456"

# Fetch all users
users = supabase.auth.admin.list_users()
found_user = None

for u in users:
    if getattr(u, 'email', '') == email:
        found_user = u
        break

if found_user:
    try:
        supabase.auth.admin.update_user_by_id(found_user.id, {"password": new_password})
        print(f"Password for {email} has been reset to: {new_password}")
    except Exception as e:
        print(f"Failed to reset password: {e}")
else:
    print("User NOT FOUND.")
