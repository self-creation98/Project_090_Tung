"""
Dashboard API — BFF (Backend For Frontend) endpoints.
Gom dữ liệu từ nhiều bảng thành một cục duy nhất để tối ưu hoá thời gian tải trang.
"""

import logging
from datetime import datetime
from fastapi import APIRouter, Depends

from src.backend.database import get_supabase
from src.backend.api.deps import get_current_active_user
from src.backend.schemas import UserInfo

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

def _ok(data):
    return {"success": True, "data": data}

def _err(msg: str, status_code: int = 400):
    return {"success": False, "error": msg}

@router.get("/new_hire")
async def get_dashboard_new_hire(current_user: UserInfo = Depends(get_current_active_user)):
    """
    Lấy toàn bộ dữ liệu cần thiết cho New Hire Dashboard trong 1 lần gọi.
    Bao gồm: Thông tin nhân viên, Checklist (owner=new_hire), Preboarding docs.
    """
    try:
        supabase = get_supabase()
        employee_id = current_user.id

        # 1. Lấy thông tin nhân viên (đảm bảo cập nhật mới nhất)
        emp_res = supabase.table("employees").select("*").eq("id", employee_id).execute()
        emp_data = emp_res.data[0] if emp_res.data else {
            "id": employee_id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "department": current_user.department,
            "start_date": datetime.now().date().isoformat()
        }

        # 2. Lấy Checklist items dành cho nhân viên này
        cl_res = supabase.table("checklist_items").select("*").eq("employee_id", employee_id).eq("owner", "new_hire").order("sort_order").execute()
        checklist_items = cl_res.data or []

        # 3. Lấy Preboarding documents
        doc_res = supabase.table("preboarding_documents").select("*").eq("employee_id", employee_id).execute()
        preboarding_docs = doc_res.data or []

        return _ok({
            "employee": emp_data,
            "checklist_items": checklist_items,
            "preboarding_documents": preboarding_docs
        })

    except Exception as e:
        logger.error(f"Error in get_dashboard_new_hire: {e}")
        return _err(str(e))

@router.get("/manager")
async def get_dashboard_manager(current_user: UserInfo = Depends(get_current_active_user)):
    """
    Lấy dữ liệu cho Manager Dashboard: danh sách nhân sự quản lý trực tiếp + completion %, 
    checklist cần duyệt, nhắc nhở.
    """
    try:
        supabase = get_supabase()

        # 1. Lấy nhân viên đang onboarding mà manager phụ trách
        # Giả định ở đây: lấy tất cả vì role manager thường sẽ xem hết trong bản demo, 
        # Hoặc lọc những ai có onboarding_status != terminated.
        # Ở bản gốc ManagerDashboard, nó lấy toàn bộ từ listEmployees() rồi lọc onboarding_status
        emp_res = supabase.table("employees").select("id, full_name, role, department, start_date, onboarding_status, health_score").in_("onboarding_status", ["pre_boarding", "in_progress"]).neq("id", current_user.id).execute()
        employees = emp_res.data or []
        
        emp_ids = [e["id"] for e in employees]
        
        # Join completion percentage
        if emp_ids:
            plans_res = supabase.table("onboarding_plans").select("employee_id, completion_percentage").in_("employee_id", emp_ids).execute()
            plan_map = {p["employee_id"]: p["completion_percentage"] for p in (plans_res.data or [])}
            for e in employees:
                e["completion_percentage"] = plan_map.get(e["id"], 0)
        
        # 2. Lấy Checklist items chờ Manager xác nhận
        manager_checklist = []
        if emp_ids:
            cl_res = supabase.table("checklist_items").select("*").in_("employee_id", emp_ids[:5]).eq("owner", "manager").order("sort_order").execute()
            manager_checklist = cl_res.data or []
            
        # 3. Lấy Reminder Logs (escalation_tier=2)
        rem_res = supabase.table("reminder_logs").select("*").eq("escalation_tier", 2).order("sent_at", desc=True).limit(10).execute()
        recent_reminders = rem_res.data or []

        return _ok({
            "my_employees": employees,
            "manager_checklist_items": manager_checklist,
            "manager_reminders": recent_reminders
        })

    except Exception as e:
        return _err(str(e))

from src.backend.api.analytics import overview, content_gaps, bottlenecks
from src.backend.api.reminders import get_reminder_stats
from src.backend.api.employees import list_employees
from concurrent.futures import ThreadPoolExecutor

@router.get("/hr")
def get_dashboard_hr(current_user: UserInfo = Depends(get_current_active_user)):
    """
    Lấy dữ liệu cho HR Dashboard thông qua ThreadPoolExecutor
    để gom 5 truy vấn vào 1 request, tiết kiệm 4 lần xác thực JWT với Supabase.
    """
    try:
        with ThreadPoolExecutor(max_workers=5) as executor:
            f_overview = executor.submit(overview, current_user)
            f_rem = executor.submit(get_reminder_stats, current_user)
            # list_employees expects: department, onboarding_status, health_score, current_user
            f_emp = executor.submit(list_employees, None, None, None, current_user)
            f_gaps = executor.submit(content_gaps, current_user)
            # bottlenecks expects: min_affected, department, current_user
            f_bots = executor.submit(bottlenecks, 2, None, current_user)
            
            overview_res = f_overview.result()
            rem_stats_res = f_rem.result()
            emp_res = f_emp.result()
            gaps_res = f_gaps.result()
            bots_res = f_bots.result()
            
        return _ok({
            "overview": overview_res["data"] if overview_res.get("success") else None,
            "reminder_stats": rem_stats_res["data"] if rem_stats_res.get("success") else None,
            "employees": emp_res["data"] if emp_res.get("success") else None,
            "content_gaps": gaps_res["data"] if gaps_res.get("success") else None,
            "bottlenecks": bots_res["data"] if bots_res.get("success") else None,
        })
    except Exception as e:
        logger.error(f"Error in get_dashboard_hr: {e}")
        return _err(str(e))
