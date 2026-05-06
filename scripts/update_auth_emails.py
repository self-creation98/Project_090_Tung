"""
Script: Update Supabase Auth users email from @company.com → @gmail.com
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
load_dotenv()

from supabase import create_client

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# List and update auth users
auth_users = supabase.auth.admin.list_users()
updated = 0

for u in auth_users:
    email = u.email if hasattr(u, 'email') else None
    uid = u.id if hasattr(u, 'id') else None
    if email and email.endswith("@company.com") and uid:
        new_email = email.replace("@company.com", "@gmail.com")
        print(f"  Auth: {email} -> {new_email}")
        try:
            supabase.auth.admin.update_user_by_id(uid, {"email": new_email})
            updated += 1
        except Exception as e:
            print(f"    ERROR: {e}")

print(f"\nUpdated {updated} auth users to @gmail.com")

# Verify
print("\nVerification:")
auth_users2 = supabase.auth.admin.list_users()
for u in auth_users2:
    email = u.email if hasattr(u, 'email') else str(u)
    print(f"  {email}")
