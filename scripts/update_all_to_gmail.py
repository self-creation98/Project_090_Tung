"""
Script: Update all emails in Supabase (employees and auth users) to end with @gmail.com
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
load_dotenv()

from supabase import create_client

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# 1. Update Employees
print("Updating Employees...")
res = supabase.table("employees").select("id, email").execute()
employees = res.data or []

emp_updated = 0
for emp in employees:
    email = emp.get("email")
    if email and not email.endswith("@gmail.com"):
        username = email.split("@")[0]
        new_email = f"{username}@gmail.com"
        print(f"  Emp: {email} -> {new_email}")
        supabase.table("employees").update({"email": new_email}).eq("id", emp["id"]).execute()
        emp_updated += 1

print(f"Updated {emp_updated} employees.")

# 2. Update Auth Users
print("\nUpdating Auth Users...")
auth_users = supabase.auth.admin.list_users()
auth_updated = 0

for u in auth_users:
    email = u.email if hasattr(u, 'email') else None
    uid = u.id if hasattr(u, 'id') else None
    
    if email and not email.endswith("@gmail.com") and uid:
        username = email.split("@")[0]
        new_email = f"{username}@gmail.com"
        print(f"  Auth: {email} -> {new_email}")
        try:
            supabase.auth.admin.update_user_by_id(uid, {"email": new_email})
            auth_updated += 1
        except Exception as e:
            print(f"    ERROR: {e}")

print(f"Updated {auth_updated} auth users.")
