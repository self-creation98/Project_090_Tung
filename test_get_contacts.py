import asyncio
from src.agent.tools import get_onboarding_contacts
from src.backend.database import get_supabase

# Find an employee ID first
supabase = get_supabase()
res = supabase.table("employees").select("id").limit(1).execute()
if res.data:
    emp_id = res.data[0]["id"]
    print(f"Testing with employee_id: {emp_id}")
    result = get_onboarding_contacts(emp_id)
    print("Result:")
    print(result)
else:
    print("No employees found.")
