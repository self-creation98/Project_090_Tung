import os
import sys
from dotenv import load_dotenv
from datetime import date, timedelta, datetime
import uuid

# Fix Windows encoding issue
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
load_dotenv()

from supabase import create_client

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
    sys.exit(1)

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Data Definition
today = date.today()
now = datetime.now()

DEMO_EMPLOYEES = [
    {"name": "Nguyễn Văn An", "email": "an.nguyen@demo.com", "role": "nhan_vien_moi", "dept": "IT", "status": "in_progress", "health": "red", "pct": 45, "join_offset": -7},
    {"name": "Trần Thị Mai", "email": "mai.tran@demo.com", "role": "nhan_vien_moi", "dept": "Sales", "status": "in_progress", "health": "red", "pct": 40, "join_offset": -4},
    {"name": "Lê Hoàng Hải", "email": "hai.le@demo.com", "role": "nhan_vien_moi", "dept": "Marketing", "status": "in_progress", "health": "yellow", "pct": 60, "join_offset": -2},
    {"name": "Phạm Xuân Bách", "email": "bach.pham@demo.com", "role": "nhan_vien_moi", "dept": "Product", "status": "in_progress", "health": "yellow", "pct": 30, "join_offset": -1},
    {"name": "Hoàng Minh Tâm", "email": "tam.hoang@demo.com", "role": "nhan_vien_moi", "dept": "HR", "status": "in_progress", "health": "green", "pct": 90, "join_offset": -10},
    {"name": "Đỗ Quang Hưng", "email": "hung.do@demo.com", "role": "nhan_vien_moi", "dept": "IT", "status": "pre_boarding", "health": "green", "pct": 0, "join_offset": 5},
    {"name": "Vũ Thu Thảo", "email": "thao.vu@demo.com", "role": "nhan_vien_moi", "dept": "Finance", "status": "pre_boarding", "health": "green", "pct": 0, "join_offset": 7},
    {"name": "Bùi Đức Anh", "email": "anh.bui@demo.com", "role": "nhan_vien_moi", "dept": "Sales", "status": "pre_boarding", "health": "green", "pct": 0, "join_offset": 3},
    {"name": "Ngô Bích Ngọc", "email": "ngoc.ngo@demo.com", "role": "nhan_vien_moi", "dept": "IT", "status": "pre_boarding", "health": "green", "pct": 0, "join_offset": 2},
    {"name": "Phan Hữu Thắng", "email": "thang.phan@demo.com", "role": "nhan_vien_moi", "dept": "Product", "status": "completed", "health": "green", "pct": 100, "join_offset": -30},
    {"name": "Đặng Thị Hoa", "email": "hoa.dang@demo.com", "role": "nhan_vien_moi", "dept": "Marketing", "status": "completed", "health": "green", "pct": 100, "join_offset": -25},
    {"name": "Lý Thanh Tùng", "email": "tung.ly@demo.com", "role": "nhan_vien_moi", "dept": "IT", "status": "completed", "health": "green", "pct": 100, "join_offset": -40},
    {"name": "Đinh Tuấn Kiệt", "email": "kiet.dinh@demo.com", "role": "nhan_vien_moi", "dept": "Sales", "status": "completed", "health": "green", "pct": 100, "join_offset": -28},
]

def clear_old_demo_data():
    print("Clearing old demo employees...")
    try:
        page = 1
        while True:
            users_res = supabase.auth.admin.list_users(page=page, per_page=100)
            users = users_res if isinstance(users_res, list) else getattr(users_res, 'users', [])
            if not users:
                break
            
            deleted_any = False
            for u in users:
                if u.email and u.email.endswith("@demo.com"):
                    print(f"Deleting user {u.email}...")
                    try:
                        supabase.auth.admin.delete_user(u.id)
                        deleted_any = True
                    except Exception as ex:
                        print(f"Failed to delete auth user {u.email}: {ex}")
            
            if not deleted_any and len(users) < 100:
                break
            elif not deleted_any:
                page += 1
            # If we deleted some, stay on same page as list shifts

    except Exception as e:
        print("Could not list auth users:", e)
        
    print("Cleaning up database tables...")
    try:
        res = supabase.table("employees").select("id, email").like("email", "%@demo.com").execute()
        emp_ids = [e["id"] for e in res.data]
        if emp_ids:
            supabase.table("sentiment_logs").delete().in_("employee_id", emp_ids).execute()
            supabase.table("stakeholder_tasks").delete().in_("employee_id", emp_ids).execute()
            supabase.table("reminder_logs").delete().in_("employee_id", emp_ids).execute()
            supabase.table("checklist_items").delete().in_("employee_id", emp_ids).execute()
            supabase.table("onboarding_plans").delete().in_("employee_id", emp_ids).execute()
            supabase.table("preboarding_documents").delete().in_("employee_id", emp_ids).execute()
            supabase.table("chatbot_conversations").delete().in_("employee_id", emp_ids).execute()
            supabase.table("employees").delete().in_("id", emp_ids).execute()
    except Exception as ex:
        print("Table cleanup error:", ex)

    # Ensure admin@gmail.com has the name "Chị Lan"
    try:
        admin_res = supabase.table("employees").select("id").eq("email", "admin@gmail.com").execute()
        if admin_res.data:
            supabase.table("employees").update({"full_name": "Chị Lan"}).eq("email", "admin@gmail.com").execute()
    except Exception as ex:
        pass

def seed_data():
    clear_old_demo_data()

    print("Seeding 13 new demo employees...")
    last_emp_id = None
    for emp_data in DEMO_EMPLOYEES:
        try:
            auth_res = supabase.auth.admin.create_user({
                "email": emp_data["email"],
                "password": "password123",
                "email_confirm": True,
                "user_metadata": {"full_name": emp_data["name"]}
            })
            emp_id = auth_res.user.id
            last_emp_id = emp_id
            start_date = (today + timedelta(days=emp_data["join_offset"])).isoformat()
            
            # Create employee record (NO completion_percentage)
            supabase.table("employees").insert({
                "id": emp_id,
                "email": emp_data["email"],
                "full_name": emp_data["name"],
                "employee_code": f"EMP{emp_id[:6].upper()}",
                "role": "junior",
                "vai_tro": emp_data["role"],
                "department": emp_data["dept"],
                "onboarding_status": emp_data["status"],
                "health_score": emp_data["health"],
                "start_date": start_date,
                "updated_at": now.isoformat()
            }).execute()

            # Insert Plan for all
            plan_id = str(uuid.uuid4())
            supabase.table("onboarding_plans").insert({
                "id": plan_id,
                "employee_id": emp_id,
                "status": "dang_thuc_hien" if emp_data["status"] == "in_progress" else ("hoan_thanh" if emp_data["status"] == "completed" else "da_duyet"),
                "completion_percentage": emp_data["pct"],
                "total_items": 10,
                "completed_items": int(10 * emp_data["pct"] / 100)
            }).execute()

            # Seed specifics for "Nguyễn Văn An" and "Trần Thị Mai"
            if emp_data["health"] == "red":
                print(f"Seeding bottleneck tasks for {emp_data['name']}")
                
                # Insert overdue tasks
                supabase.table("checklist_items").insert([
                    {
                        "plan_id": plan_id,
                        "employee_id": emp_id,
                        "title": "Hoàn thiện hồ sơ thuế",
                        "category": "legal",
                        "status": "chua_bat_dau",
                        "deadline_date": (today - timedelta(days=4)).isoformat(),
                        "owner": "employee"
                    },
                    {
                        "plan_id": plan_id,
                        "employee_id": emp_id,
                        "title": "Thiết lập quyền truy cập Github",
                        "category": "it",
                        "status": "chua_bat_dau",
                        "deadline_date": (today - timedelta(days=3)).isoformat(),
                        "owner": "it_admin"
                    }
                ]).execute()
                
                # Insert negative sentiment
                supabase.table("sentiment_logs").insert({
                    "employee_id": emp_id,
                    "sentiment": "frustrated",
                    "confidence": 0.85,
                }).execute()

                # Insert Stakeholder Task
                supabase.table("stakeholder_tasks").insert({
                    "employee_id": emp_id,
                    "assigned_to_team": "it",
                    "title": "Cấp quyền Github cho Nguyễn Văn An",
                    "status": "pending",
                    "deadline": (today - timedelta(days=3)).isoformat()
                }).execute()
                
        except Exception as e:
            print(f"Error seeding {emp_data['name']}: {e}")

    print("Seeding reminders & content gaps...")
    if last_emp_id:
        try:
            supabase.table("reminder_logs").insert([
                {"employee_id": last_emp_id, "escalation_tier": 1, "message": "Nhắc nhở Tier 1", "sent_to": "employee"},
                {"employee_id": last_emp_id, "escalation_tier": 2, "message": "Nhắc nhở Tier 2", "sent_to": "manager"},
                {"employee_id": last_emp_id, "escalation_tier": 3, "message": "Nhắc nhở Tier 3", "sent_to": "hr"},
            ]).execute()
        except Exception as e:
            print("Could not seed reminder_logs:", e)

    # Mock some content gaps
    try:
        # Avoid duplicate topics if they exist, but simple insert for demo
        supabase.table("unanswered_questions").insert([
            {"question_text": "Chính sách làm việc remote tuần mấy buổi?", "topic_cluster": "Chính sách Remote", "reviewed": False},
            {"question_text": "Công ty có cho WFH không?", "topic_cluster": "Chính sách Remote", "reviewed": False},
            {"question_text": "Thủ tục đăng ký vé xe tháng ở hầm tòa nhà thế nào?", "topic_cluster": "Gửi xe", "reviewed": False},
        ]).execute()
    except Exception as e:
        print("Could not seed unanswered_questions:", e)

    print("Seed completed successfully!")

if __name__ == "__main__":
    seed_data()
