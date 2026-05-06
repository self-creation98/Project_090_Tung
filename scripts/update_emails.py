"""
Script: Kiểm tra và cập nhật email domain trong Supabase employees table.
Chuyển tất cả @company.com → @gmail.com
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
load_dotenv()

from supabase import create_client

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# 1. List all employees
print("=" * 60)
print("DANH SÁCH EMPLOYEES HIỆN TẠI:")
print("=" * 60)
res = supabase.table("employees").select("id, email, full_name, vai_tro, department").execute()
employees = res.data or []

for emp in employees:
    domain = emp["email"].split("@")[-1] if emp.get("email") else "N/A"
    marker = " ⚠️  NEEDS UPDATE" if domain == "company.com" else " ✅"
    print(f"  {emp['full_name']:25s} | {emp['email']:30s} | {emp['vai_tro']:15s} | {emp['department']}{marker}")

print(f"\nTổng: {len(employees)} nhân viên")

# 2. Update company.com → gmail.com
to_update = [e for e in employees if e.get("email", "").endswith("@company.com")]
print(f"\n{'=' * 60}")
print(f"CẦN CẬP NHẬT: {len(to_update)} nhân viên có email @company.com")
print(f"{'=' * 60}")

if to_update:
    for emp in to_update:
        old_email = emp["email"]
        new_email = old_email.replace("@company.com", "@gmail.com")
        print(f"  Updating: {old_email} → {new_email}")
        supabase.table("employees").update({"email": new_email}).eq("id", emp["id"]).execute()
    
    print(f"\n✅ Đã cập nhật {len(to_update)} email thành @gmail.com")
    
    # 3. Verify
    print(f"\n{'=' * 60}")
    print("SAU KHI CẬP NHẬT:")
    print(f"{'=' * 60}")
    res2 = supabase.table("employees").select("id, email, full_name, vai_tro").execute()
    for emp in (res2.data or []):
        print(f"  {emp['full_name']:25s} | {emp['email']:30s} | {emp['vai_tro']}")
else:
    print("  Không có email @company.com nào cần cập nhật.")

# 4. Also check Supabase Auth users
print(f"\n{'=' * 60}")
print("SUPABASE AUTH USERS:")
print(f"{'=' * 60}")
try:
    auth_users = supabase.auth.admin.list_users()
    for u in auth_users:
        email = u.email if hasattr(u, 'email') else str(u)
        print(f"  Auth user: {email}")
except Exception as e:
    print(f"  Không thể list auth users: {e}")
