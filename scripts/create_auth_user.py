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
password = "password123"

print(f"Creating Supabase Auth user: {email} with password: {password}")

try:
    response = supabase.auth.admin.create_user({
        "email": email,
        "password": password,
        "email_confirm": True
    })
    print(f"Successfully created user! ID: {response.user.id}")
except Exception as e:
    print(f"Failed to create user: {e}")
