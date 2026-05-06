"""
Script kiểm tra đồng bộ giữa bảng employees và Supabase Auth.
So sánh danh sách email trong employees vs auth.users.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
load_dotenv()

from supabase import create_client

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
supabase = create_client(url, key)

# 1. Lấy tất cả employees
print("=" * 60)
print("📋 Danh sách EMPLOYEES trong database:")
print("=" * 60)
emp_result = supabase.table("employees").select("email, full_name, vai_tro, department").execute()
emp_emails = set()
for emp in emp_result.data:
    emp_emails.add(emp["email"].lower())
    print(f"  ✅ {emp['email']:<40} | {emp['full_name']:<20} | {emp['vai_tro']:<15} | {emp['department']}")

print(f"\nTổng: {len(emp_emails)} employees")

# 2. Lấy tất cả Auth users (admin API)
print("\n" + "=" * 60)
print("🔐 Danh sách AUTH USERS trên Supabase Auth:")
print("=" * 60)
auth_users = supabase.auth.admin.list_users()
auth_emails = set()
for u in auth_users:
    email = u.email.lower() if u.email else ""
    if email:
        auth_emails.add(email)
        print(f"  🔑 {email:<40} | created: {str(u.created_at)[:19]}")

print(f"\nTổng: {len(auth_emails)} auth users")

# 3. So sánh
print("\n" + "=" * 60)
print("🔍 KẾT QUẢ SO SÁNH:")
print("=" * 60)

in_emp_not_auth = emp_emails - auth_emails
in_auth_not_emp = auth_emails - emp_emails
in_both = emp_emails & auth_emails

print(f"\n✅ Có trong CẢ HAI (đăng nhập được): {len(in_both)}")
for e in sorted(in_both):
    print(f"   ✅ {e}")

if in_emp_not_auth:
    print(f"\n⚠️  Có trong EMPLOYEES nhưng KHÔNG có Auth (KHÔNG đăng nhập được): {len(in_emp_not_auth)}")
    for e in sorted(in_emp_not_auth):
        print(f"   ❌ {e}")
else:
    print(f"\n✅ Tất cả employees đều có tài khoản Auth!")

if in_auth_not_emp:
    print(f"\n⚠️  Có Auth nhưng KHÔNG có trong EMPLOYEES (đăng nhập sẽ bị 403): {len(in_auth_not_emp)}")
    for e in sorted(in_auth_not_emp):
        print(f"   ⚠️  {e}")
else:
    print(f"\n✅ Tất cả auth users đều có trong employees!")
