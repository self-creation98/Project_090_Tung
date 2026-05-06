"""
Seed Demo Data — AI Onboarding Module
======================================
Tạo dataset persona-driven cho demo ngày 15/05.

Câu chuyện:
- Main character: Nguyễn Văn An (NV-2026-007) — Software Engineer junior,
  start 7 ngày trước, đang stuck nặng (health=red, sentiment dốc xuống).
- 13 NV total: 2 đỏ, 3 vàng, 8 xanh — distribution thực tế.
- Bottleneck pattern: Security Training và Setup Jira nổi bật rõ rệt.
- Content gaps: 3 cluster mạnh (claim bảo hiểm, đánh giá probation, remote work).

Dùng:
    python seed_demo_data.py --reset       # wipe + recreate (mặc định)
    python seed_demo_data.py --verbose     # in chi tiết từng record
    python seed_demo_data.py --dry-run     # chỉ in plan, không insert

Yêu cầu:
    pip install supabase python-dotenv
    Tạo .env với SUPABASE_URL và SUPABASE_SERVICE_KEY
"""

import argparse
import os
import sys
import random
import unicodedata
from datetime import datetime, date, timedelta, timezone
from typing import Optional
from uuid import uuid4

try:
    from supabase import create_client, Client
    from dotenv import load_dotenv
except ImportError:
    print("Thiếu dependency. Chạy: pip install supabase python-dotenv")
    sys.exit(1)

load_dotenv()

# ============================================================================
# CONFIG
# ============================================================================

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_SERVICE_KEY")  # Service key để bypass RLS

# Cố định seed để mỗi lần chạy ra cùng kết quả (tên, UUID không cố định)
random.seed(42)

# "Hôm nay" trong context demo — dùng để tính start_date relative
TODAY = date.today()
NOW = datetime.now(timezone.utc)

# ============================================================================
# PERSONAS — 13 NHÂN VIÊN
# ============================================================================

# Mỗi persona: (employee_code, full_name, role, dept, seniority,
#               days_since_start, health, completion_target_pct,
#               story_tag)
#
# story_tag dùng để generate checklist + sentiment khớp persona.
EMPLOYEES = [
    # MAIN CHARACTER — câu chuyện chính của demo
    ("NV-2026-007", "Nguyễn Văn An",       "software_engineer", "engineering", "junior",  7, "red",    15, "stuck_main"),

    # Đỏ thứ 2 — backup story
    ("NV-2026-005", "Cao Thanh Lâm",        "software_engineer", "engineering", "junior",  9, "red",    22, "stuck_secondary"),

    # Vàng — có vài vấn đề nhưng đang xử lý
    ("NV-2026-006", "Nguyễn Văn Bảo",       "software_engineer", "engineering", "junior",  9, "yellow", 45, "yellow_progressing"),
    ("NV-2026-008", "Phạm Thanh Tùng",      "software_engineer", "engineering", "junior",  4, "yellow", 75, "yellow_late_start"),
    ("NV-2026-013", "Trần Thị Hương",       "data_analyst",      "data",        "junior",  6, "yellow", 50, "yellow_progressing"),

    # Xanh — đang đi đúng tiến độ
    ("NV-2026-001", "Lê Minh Tuấn",         "software_engineer", "engineering", "senior", 14, "green",  88, "healthy"),
    ("NV-2026-002", "Trần Phương Linh",     "product_manager",   "product",     "senior", 12, "green",  82, "healthy"),
    ("NV-2026-003", "Hoàng Thị Mai",        "designer",          "design",      "junior", 11, "green",  78, "healthy"),
    ("NV-2026-004", "Vũ Hữu Đạt",           "devops_engineer",   "engineering", "senior", 13, "green",  91, "healthy"),
    ("NV-2026-014", "Đỗ Thị Quỳnh",         "marketing_lead",    "marketing",   "senior", 10, "green",  72, "healthy"),
    ("NV-2026-015", "Bùi Quang Huy",        "software_engineer", "engineering", "junior",  8, "green",  68, "healthy"),

    # Pre-boarding — chưa start
    ("NV-2026-011", "Phạm Văn Tiến",        "software_engineer", "engineering", "senior", -3, "green",   0, "preboarding"),
    ("NV-2026-012", "Nguyễn Văn Test",      "software_engineer", "engineering", "junior", -1, "green",   0, "preboarding"),
]

# HR Admin & Manager (để FK manager_id, approved_by trỏ đến đúng người)
HR_ADMIN = ("HR-001", "Lê Thị Lan", "hr_manager", "hr", "senior", 365, "green", 100, "admin", "hr_admin")
MANAGER_ENG = ("MGR-001", "Phạm Đức Hùng", "engineering_manager", "engineering", "senior", 730, "green", 100, "admin", "quan_ly")
MANAGER_DATA = ("MGR-002", "Trần Văn Hải", "data_lead", "data", "senior", 600, "green", 100, "admin", "quan_ly")
MANAGER_PRODUCT = ("MGR-003", "Lý Thị Phương", "product_director", "product", "senior", 800, "green", 100, "admin", "quan_ly")

# ============================================================================
# CHECKLIST TEMPLATE — 12 tasks chuẩn
# ============================================================================
# (title, category, week, deadline_day, owner, is_mandatory, is_compliance)
# deadline_day = ngày kể từ start_date

CHECKLIST_TEMPLATE = [
    ("Hoàn thành hồ sơ HR", "admin", 1, 2, "new_hire", True, False),
    ("Setup tài khoản email công ty", "tools", 1, 1, "it", True, False),
    ("Setup VPN", "tools", 1, 2, "it", True, False),
    ("Setup tài khoản Jira", "tools", 1, 3, "it", True, False),
    ("Setup laptop & dev environment", "tools", 1, 3, "it", True, False),
    ("Đọc & ký nội quy công ty", "compliance", 1, 3, "new_hire", True, True),
    ("Hoàn thành Security Training", "training", 1, 5, "new_hire", True, True),
    ("Meet buddy/mentor", "social", 1, 4, "manager", True, False),
    ("1-on-1 đầu tiên với Manager", "social", 1, 5, "manager", True, False),
    ("Đọc tài liệu role-specific", "role_specific", 2, 10, "new_hire", True, False),
    ("Hoàn thành Compliance Training", "compliance", 2, 10, "new_hire", True, True),
    ("Set 30-60-90 day goals", "role_specific", 2, 14, "manager", True, False),
]

# ============================================================================
# BOTTLENECK PATTERN — quyết định task nào stuck cho bao nhiêu NV
# ============================================================================
# Đây là phần quan trọng nhất cho chart Bottleneck Analysis.
# Số NV (trên 13) bị overdue ở task này. Pattern realistic: 1-2 task nổi bật.
BOTTLENECK_DISTRIBUTION = {
    "Hoàn thành Security Training": 5,   # 38% — top bottleneck
    "Setup tài khoản Jira": 4,           # 31%
    "Meet buddy/mentor": 3,              # 23%
    "Hoàn thành hồ sơ HR": 2,            # 15%
    "Setup laptop & dev environment": 2, # 15%
    "1-on-1 đầu tiên với Manager": 1,    # 8%
    "Setup VPN": 1,                      # 8%
    # Các task khác: 0 overdue
}

# ============================================================================
# CONTENT GAP CLUSTERS — cho chart bubble
# ============================================================================
# (topic, num_questions, priority, sample_questions)
CONTENT_GAPS = [
    (
        "Quy trình claim bảo hiểm sức khỏe",
        8,
        "high",
        [
            "Cho em hỏi quy trình claim bảo hiểm sức khỏe của công ty mình thế nào ạ?",
            "Em bị ốm muốn dùng BHSK thì phải làm sao?",
            "Bảo hiểm sức khỏe áp dụng cho người nhà không ạ?",
            "Khi đi khám có cần báo trước không?",
            "Limit BHSK 1 năm là bao nhiêu vậy ạ?",
            "Claim bảo hiểm bao lâu thì được duyệt?",
            "Có danh sách bệnh viện liên kết không?",
            "Em cần giấy tờ gì để claim BHSK?",
        ],
    ),
    (
        "Tiêu chí đánh giá thử việc",
        5,
        "medium",
        [
            "Tiêu chí đánh giá thử việc cụ thể như thế nào?",
            "Em hỏi quy trình đánh giá probation ạ",
            "Đánh giá thử việc dựa trên KPI gì?",
            "Nếu không đạt probation thì sao?",
            "Probation review được tổ chức khi nào?",
        ],
    ),
    (
        "Chính sách remote work cho engineer",
        4,
        "medium",
        [
            "Engineer được WFH bao nhiêu ngày 1 tuần?",
            "Có thể remote work full-time không?",
            "Chính sách WFH áp dụng từ khi nào?",
            "WFH có cần xin phép trước không?",
        ],
    ),
    # Long tail — câu hỏi lẻ, không cluster
    ("Đặt phòng họp",          1, "low", ["Em đặt phòng họp Tầng 5 thế nào ạ?"]),
    ("Chính sách OT",          2, "low", ["Có chính sách overtime không?", "OT được tính lương thế nào?"]),
    ("Đăng ký gửi xe",         1, "low", ["Đăng ký vé tháng gửi xe ở đâu ạ?"]),
    ("Mua đồ ăn canteen",      1, "low", ["Canteen công ty mở giờ nào?"]),
]

# ============================================================================
# SENTIMENT TREND CHO MAIN CHARACTER (Nguyễn Văn An)
# ============================================================================
# 7 ngày qua, dốc xuống đẹp như sách giáo khoa
AN_SENTIMENT_TIMELINE = [
    # (days_ago, sentiment_label, confidence, topics)
    (7, "positive",   0.72, ["onboarding", "first_day"]),
    (6, "positive",   0.65, ["docs", "policy"]),
    (5, "neutral",    0.55, ["it_setup", "jira"]),
    (4, "confused",   0.48, ["jira", "buddy"]),
    (3, "frustrated", 0.42, ["jira", "manager", "deadline"]),
    (2, "frustrated", 0.35, ["overdue", "buddy", "support"]),
    (1, "negative",   0.22, ["stuck", "no_response", "frustration"]),
]

# Conversation logs cho An — kể đúng câu chuyện
AN_CONVERSATIONS = [
    {
        "days_ago": 4,
        "messages": [
            ("user", "Em chưa được manager assign buddy thì làm sao ạ?", None, 0.45),
            ("assistant", "Mình tìm thấy thông tin về chương trình buddy nhưng không rõ quy trình assign. Bạn có muốn mình chuyển câu hỏi cho HR không?", None, 0.45),
        ],
        "low_confidence": True,
    },
    {
        "days_ago": 3,
        "messages": [
            ("user", "Tôi chưa có Jira, không setup dev env được, deadline gần đến rồi", None, 0.38),
            ("assistant", "Mình sẽ tạo task IT để xử lý ngay. Đã gửi yêu cầu, IT sẽ phản hồi trong vài giờ.", {"action": "create_it_ticket"}, 0.38),
        ],
        "low_confidence": False,
    },
    {
        "days_ago": 2,
        "messages": [
            ("user", "Quy trình claim bảo hiểm sức khỏe của công ty thế nào?", None, 0.28),
            ("assistant", "Mình chưa tìm thấy tài liệu về quy trình claim BHSK. Bạn có muốn mình chuyển cho HR không?", None, 0.28),
        ],
        "low_confidence": True,
    },
    {
        "days_ago": 1,
        "messages": [
            ("user", "Tôi nên làm gì tiếp đây? Tôi đang stuck quá", None, 0.20),
            ("assistant", "Bạn còn 4 task quá hạn. Mình đề xuất escalate cho Manager và HR để hỗ trợ ngay.", {"action": "escalate_hr"}, 0.20),
        ],
        "low_confidence": False,
    },
]

# ============================================================================
# HELPERS
# ============================================================================

def log(msg: str, verbose: bool = False, level: str = "info"):
    if level == "section":
        print(f"\n{'=' * 60}\n{msg}\n{'=' * 60}")
    elif level == "step":
        print(f"\n→ {msg}")
    elif verbose or level == "warn":
        prefix = "  ⚠" if level == "warn" else "  •"
        print(f"{prefix} {msg}")


def days_ago_to_iso(days: int) -> str:
    return (NOW - timedelta(days=days)).isoformat()


def get_dept_manager_id(dept: str, manager_map: dict) -> Optional[str]:
    """Map department → manager UUID."""
    return manager_map.get(dept)

def remove_accents(input_str: str) -> str:
    nfkd_form = unicodedata.normalize('NFKD', input_str)
    return u"".join([c for c in nfkd_form if not unicodedata.combining(c)]).replace('đ', 'd').replace('Đ', 'D')


# ============================================================================
# RESET — wipe data theo đúng thứ tự FK
# ============================================================================

def reset_database(supabase: Client, verbose: bool = False):
    """Xóa data cũ theo đúng thứ tự dependency."""
    log("RESET DATABASE", level="section")

    # Thứ tự xóa: leaf tables trước, root tables cuối
    tables_in_order = [
        "reminder_logs",
        "sentiment_logs",
        "unanswered_questions",
        "chatbot_messages",
        "chatbot_conversations",
        "preboarding_documents",
        "stakeholder_tasks",
        "checklist_items",
        "onboarding_plans",
        "knowledge_chunks",
        "knowledge_documents",
        "employees",
    ]

    for table in tables_in_order:
        try:
            # Supabase yêu cầu filter; dùng neq impossible UUID để xóa tất cả
            result = supabase.table(table).delete().neq(
                "id", "00000000-0000-0000-0000-000000000000"
            ).execute()
            count = len(result.data) if result.data else 0
            log(f"Đã xóa {count} records từ {table}", verbose)
        except Exception as e:
            log(f"Lỗi khi xóa {table}: {e}", level="warn")


# ============================================================================
# SEED EMPLOYEES + MANAGERS
# ============================================================================

def seed_employees(supabase: Client, verbose: bool, dry_run: bool) -> dict:
    """
    Seed HR admin, managers, và 13 NV.
    Trả về: {employee_code: uuid} để các bảng khác reference.
    """
    log("SEED EMPLOYEES", level="section")
    code_to_id = {}
    
    # Lấy danh sách Auth Users
    auth_map = {}
    try:
        users = supabase.auth.admin.list_users()
        for u in users:
            if u.email:
                auth_map[u.email.lower()] = u.id
        log(f"Đã tải {len(auth_map)} auth users từ hệ thống", verbose=True)
    except Exception as e:
        log(f"Lỗi khi lấy auth users: {e}. Sẽ dùng UUID random cho toàn bộ.", level="warn")

    log("--- KẾT QUẢ LINKING AUTH ---", verbose=True)

    # Tạo HR admin và managers trước (vì NV reference manager_id)
    admin_records = [HR_ADMIN, MANAGER_ENG, MANAGER_DATA, MANAGER_PRODUCT]
    for code, name, role, dept, sen, days_since_start, health, comp, _, vai_tro in admin_records:
        email = f"{code.lower()}@company.vn"
        auth_email_to_check = f"{remove_accents(name.split()[-1]).lower()}@gmail.com"
        
        # Hardcode map admin@gmail.com cho HR Admin
        if vai_tro == "hr_admin":
            auth_email_to_check = "admin@gmail.com"
        
        emp_id = None
        linked_auth = False
        if auth_email_to_check in auth_map:
            emp_id = auth_map[auth_email_to_check]
            email = auth_email_to_check  # Thay thế email công ty bằng email Auth
            linked_auth = True
        elif email in auth_map:
            emp_id = auth_map[email]
            linked_auth = True
        else:
            emp_id = str(uuid4())
            
        code_to_id[code] = emp_id

        record = {
            "id": emp_id,
            "employee_code": code,
            "full_name": name,
            "email": email,
            "personal_email": None,
            "role": role,
            "department": dept,
            "seniority": sen,
            "start_date": (TODAY - timedelta(days=days_since_start)).isoformat(),
            "manager_id": None,
            "vai_tro": vai_tro,
            "onboarding_status": "completed",
            "health_score": "green",
        }

        if not dry_run:
            supabase.table("employees").insert(record).execute()
        
        link_status = f"[LINKED AUTH: {emp_id}]" if linked_auth else f"[UUID4: {emp_id}]"
        log(f"Admin/Manager: {name} ({code}) - {email} {link_status}", verbose)

    # Map dept → manager_id để gán cho NV
    dept_manager_map = {
        "engineering": code_to_id["MGR-001"],
        "data": code_to_id["MGR-002"],
        "product": code_to_id["MGR-003"],
        "design": code_to_id["MGR-003"],
        "marketing": code_to_id["MGR-003"],
    }

    # Tạo 13 NV
    for code, name, role, dept, sen, days_since_start, health, comp, story in EMPLOYEES:
        email = f"{code.lower()}@company.vn"
        auth_email_to_check = f"{remove_accents(name.split()[-1]).lower()}@gmail.com"
        
        emp_id = None
        linked_auth = False
        if auth_email_to_check in auth_map:
            emp_id = auth_map[auth_email_to_check]
            email = auth_email_to_check
            linked_auth = True
        elif email in auth_map:
            emp_id = auth_map[email]
            linked_auth = True
        else:
            emp_id = str(uuid4())
            
        code_to_id[code] = emp_id

        # Status logic
        if story == "preboarding":
            onb_status = "pre_boarding"
        elif comp >= 100:
            onb_status = "completed"
        else:
            onb_status = "in_progress"

        start_date = TODAY - timedelta(days=days_since_start)

        record = {
            "id": emp_id,
            "employee_code": code,
            "full_name": name,
            "email": email,
            "personal_email": None,
            "role": role,
            "department": dept,
            "seniority": sen,
            "start_date": start_date.isoformat(),
            "manager_id": dept_manager_map.get(dept),
            "vai_tro": "nhan_vien_moi",
            "onboarding_status": onb_status,
            "health_score": health,
        }

        if not dry_run:
            supabase.table("employees").insert(record).execute()

        marker = ""
        if story == "stuck_main":
            marker = "  ⭐ MAIN CHARACTER"
        elif health == "red":
            marker = "  🔴"
        elif health == "yellow":
            marker = "  🟡"
            
        link_status = f"[LINKED AUTH: {emp_id}]" if linked_auth else f"[UUID4: {emp_id}]"
        log(f"NV: {name} ({code}) - {email} {link_status} {marker}", verbose)

    print(f"  ✓ Đã tạo {len(admin_records) + len(EMPLOYEES)} employees")
    return code_to_id


# ============================================================================
# SEED ONBOARDING PLANS + CHECKLIST ITEMS
# ============================================================================

def seed_plans_and_checklists(
    supabase: Client, code_to_id: dict, verbose: bool, dry_run: bool
):
    log("SEED ONBOARDING PLANS + CHECKLISTS", level="section")

    hr_admin_id = code_to_id["HR-001"]
    plans_created = 0
    items_created = 0

    # Track xem mỗi task đã được assign overdue cho bao nhiêu NV
    bottleneck_count = {task: 0 for task in BOTTLENECK_DISTRIBUTION.keys()}

    # Sắp xếp NV: stuck trước (để overdue tasks được phân phối cho NV cần)
    sorted_employees = sorted(
        EMPLOYEES,
        key=lambda e: (e[6] != "red", e[6] != "yellow", e[8])  # red trước, yellow sau, xanh cuối
    )

    for code, name, role, dept, sen, days_since_start, health, comp_target, story in sorted_employees:
        emp_id = code_to_id[code]

        if story == "preboarding":
            # Pre-boarding: chưa có plan
            continue

        start_date = TODAY - timedelta(days=days_since_start)
        plan_id = str(uuid4())

        # Plan record
        plan = {
            "id": plan_id,
            "employee_id": emp_id,
            "status": "dang_thuc_hien" if comp_target < 100 else "hoan_thanh",
            "generated_by": "ai",
            "approved_by": hr_admin_id,
            "approved_at": (start_date - timedelta(days=2)).isoformat(),
            "total_items": len(CHECKLIST_TEMPLATE),
            "completed_items": 0,  # sẽ update sau
            "completion_percentage": 0,
        }

        # Tạo checklist items
        items = []
        completed_count = 0
        target_completed = round(len(CHECKLIST_TEMPLATE) * comp_target / 100)

        for idx, (title, cat, week, dline_day, owner, mandatory, compliance) in enumerate(CHECKLIST_TEMPLATE):
            item_id = str(uuid4())
            deadline = start_date + timedelta(days=dline_day)

            # Quyết định status dựa trên persona + bottleneck pattern
            status = _decide_task_status(
                title=title,
                deadline=deadline,
                story=story,
                completed_count=completed_count,
                target_completed=target_completed,
                bottleneck_count=bottleneck_count,
            )

            if status == "hoan_thanh":
                completed_count += 1

            # Nếu là overdue và task này nằm trong bottleneck → tăng counter
            if status == "qua_han" and title in bottleneck_count:
                bottleneck_count[title] += 1

            completed_at = None
            if status == "hoan_thanh":
                # Random hoàn thành trong khoảng 0-3 ngày sau deadline
                completed_at = (
                    datetime.combine(deadline, datetime.min.time())
                    + timedelta(hours=random.randint(2, 72))
                ).replace(tzinfo=timezone.utc).isoformat()

            items.append({
                "id": item_id,
                "plan_id": plan_id,
                "employee_id": emp_id,
                "title": title,
                "description": f"{title} — auto-generated cho {name}",
                "category": cat,
                "week": week,
                "deadline_day": dline_day,
                "deadline_date": deadline.isoformat(),
                "owner": owner,
                "is_mandatory": mandatory,
                "is_compliance": compliance,
                "status": status,
                "completed_at": completed_at,
                "completed_by": emp_id if status == "hoan_thanh" else None,
                "sort_order": idx,
            })

        # Update plan với completed count thực tế
        plan["completed_items"] = completed_count
        plan["completion_percentage"] = round(
            completed_count / len(CHECKLIST_TEMPLATE) * 100, 1
        )

        if not dry_run:
            supabase.table("onboarding_plans").insert(plan).execute()
            for item in items:
                supabase.table("checklist_items").insert(item).execute()

        plans_created += 1
        items_created += len(items)
        log(f"Plan {name}: {completed_count}/{len(items)} done ({plan['completion_percentage']}%)", verbose)

    print(f"  ✓ Đã tạo {plans_created} plans, {items_created} checklist items")
    print(f"  ✓ Bottleneck distribution thực tế:")
    for task, count in sorted(bottleneck_count.items(), key=lambda x: -x[1]):
        if count > 0:
            pct = round(count / 11 * 100)  # 11 NV non-preboarding
            print(f"      {task}: {count}/11 NV overdue ({pct}%)")


def _decide_task_status(
    title: str,
    deadline: date,
    story: str,
    completed_count: int,
    target_completed: int,
    bottleneck_count: dict,
) -> str:
    """
    Logic quyết định task status — kết hợp persona + bottleneck pattern.
    """
    # Đã quá deadline?
    is_past_deadline = deadline < TODAY

    # Persona-specific overrides
    if story == "stuck_main":  # An — main character
        # An stuck ở 4 task cụ thể
        an_stuck_tasks = [
            "Hoàn thành Security Training",
            "Setup tài khoản Jira",
            "Meet buddy/mentor",
            "Hoàn thành hồ sơ HR",
        ]
        if title in an_stuck_tasks:
            return "qua_han" if is_past_deadline else "dang_lam"
        # Còn lại các task dễ → đã xong
        if completed_count < target_completed:
            return "hoan_thanh"
        return "chua_bat_dau"

    if story == "stuck_secondary":  # Lâm — đỏ secondary
        stuck_tasks = ["Hoàn thành Security Training", "Setup tài khoản Jira"]
        if title in stuck_tasks:
            return "qua_han" if is_past_deadline else "dang_lam"
        if completed_count < target_completed:
            return "hoan_thanh"
        return "chua_bat_dau"

    # Yellow personas: 1 task overdue cụ thể từ bottleneck
    if story.startswith("yellow"):
        # Phân phối theo bottleneck distribution
        if title in bottleneck_count:
            current = bottleneck_count[title]
            target = BOTTLENECK_DISTRIBUTION[title]
            if current < target and is_past_deadline and random.random() < 0.6:
                return "qua_han"
        if completed_count < target_completed:
            return "hoan_thanh"
        return "dang_lam" if random.random() < 0.4 else "chua_bat_dau"

    # Healthy: phần lớn done, vài cái đang làm
    if story == "healthy":
        if title in bottleneck_count:
            current = bottleneck_count[title]
            target = BOTTLENECK_DISTRIBUTION[title]
            # 1-2 NV xanh cũng có overdue ở task hot (làm pattern realistic)
            if current < target and is_past_deadline and random.random() < 0.15:
                return "qua_han"
        if completed_count < target_completed:
            return "hoan_thanh"
        return "dang_lam" if random.random() < 0.3 else "chua_bat_dau"

    return "chua_bat_dau"


# ============================================================================
# SEED STAKEHOLDER TASKS
# ============================================================================

def seed_stakeholder_tasks(
    supabase: Client, code_to_id: dict, verbose: bool, dry_run: bool
):
    """Tạo task cho IT/Admin/Manager/Finance từ checklist items."""
    log("SEED STAKEHOLDER TASKS", level="section")

    # Lấy lại checklist_items có owner != new_hire để tạo stakeholder task tương ứng
    if dry_run:
        print("  (dry-run skip)")
        return

    items = supabase.table("checklist_items").select(
        "id, plan_id, employee_id, title, owner, deadline_date, status"
    ).neq("owner", "new_hire").execute()

    count = 0
    for item in items.data:
        team_map = {"it": "it", "manager": "manager", "hr": "hr", "admin": "admin", "finance": "finance"}
        team = team_map.get(item["owner"], "it")

        task = {
            "id": str(uuid4()),
            "plan_id": item["plan_id"],
            "employee_id": item["employee_id"],
            "checklist_item_id": item["id"],
            "assigned_to_team": team,
            "title": f"[{team.upper()}] {item['title']}",
            "description": f"Stakeholder task linked to checklist {item['id']}",
            "status": "completed" if item["status"] == "hoan_thanh" else
                      "in_progress" if item["status"] == "dang_lam" else "pending",
            "deadline": item["deadline_date"],
        }
        supabase.table("stakeholder_tasks").insert(task).execute()
        count += 1

    print(f"  ✓ Đã tạo {count} stakeholder tasks")


# ============================================================================
# SEED CHATBOT CONVERSATIONS + MESSAGES
# ============================================================================

def seed_conversations_and_sentiment(
    supabase: Client, code_to_id: dict, verbose: bool, dry_run: bool
):
    """Tạo conversation + messages + sentiment logs cho An (chính) và 1 vài NV khác."""
    log("SEED CHATBOT CONVERSATIONS + SENTIMENT", level="section")

    if dry_run:
        print("  (dry-run skip)")
        return

    an_id = code_to_id["NV-2026-007"]

    # === MAIN: Conversations cho Nguyễn Văn An ===
    for conv_data in AN_CONVERSATIONS:
        conv_id = str(uuid4())
        days_ago = conv_data["days_ago"]
        conv_start = NOW - timedelta(days=days_ago, hours=random.randint(1, 6))

        # Sentiment overall của conversation này
        sentiment_label = "frustrated" if days_ago <= 2 else "confused" if days_ago <= 4 else "neutral"

        conversation = {
            "id": conv_id,
            "employee_id": an_id,
            "channel": "slack",
            "started_at": conv_start.isoformat(),
            "ended_at": (conv_start + timedelta(minutes=random.randint(2, 8))).isoformat(),
            "message_count": len(conv_data["messages"]),
            "sentiment_overall": sentiment_label,
            "escalated": days_ago == 1,  # conv cuối escalate
        }
        supabase.table("chatbot_conversations").insert(conversation).execute()

        # Messages
        for idx, (role, content, actions, conf) in enumerate(conv_data["messages"]):
            msg = {
                "id": str(uuid4()),
                "conversation_id": conv_id,
                "role": role,
                "content": content,
                "sources": None,
                "actions_taken": actions,
                "confidence_score": conf if role == "assistant" else None,
                "feedback": None,
                "created_at": (conv_start + timedelta(seconds=idx * 30)).isoformat(),
            }
            supabase.table("chatbot_messages").insert(msg).execute()

        # Unanswered question nếu low confidence
        if conv_data["low_confidence"]:
            user_msg = next(m for m in conv_data["messages"] if m[0] == "user")
            unanswered = {
                "id": str(uuid4()),
                "employee_id": an_id,
                "conversation_id": conv_id,
                "question_text": user_msg[1],
                "reason": "low_confidence",
                "confidence_score": user_msg[3],
                "topic_cluster": None,  # sẽ cluster sau
                "reviewed": False,
            }
            supabase.table("unanswered_questions").insert(unanswered).execute()

    log(f"Đã tạo {len(AN_CONVERSATIONS)} conversations cho An", verbose)

    # === Sentiment timeline cho An ===
    for days_ago, label, conf, topics in AN_SENTIMENT_TIMELINE:
        sentiment = {
            "id": str(uuid4()),
            "employee_id": an_id,
            "conversation_id": None,
            "sentiment": label,
            "confidence": conf,
            "topics": topics,
            "created_at": days_ago_to_iso(days_ago),
        }
        supabase.table("sentiment_logs").insert(sentiment).execute()

    log(f"Đã tạo {len(AN_SENTIMENT_TIMELINE)} sentiment data points cho An", verbose)

    # === Sentiment cho NV khác — phần lớn positive/neutral, vài ô vàng ===
    for code, name, role, dept, sen, days_since_start, health, comp, story in EMPLOYEES:
        if code == "NV-2026-007" or story == "preboarding":
            continue  # An đã handle, preboarding chưa có data

        emp_id = code_to_id[code]
        # 3-5 sentiment logs trong tuần qua
        num_logs = random.randint(3, 5)
        for _ in range(num_logs):
            days_ago = random.randint(1, min(days_since_start, 7))

            if health == "red":
                label = random.choice(["frustrated", "negative", "confused"])
                conf = round(random.uniform(0.25, 0.45), 2)
            elif health == "yellow":
                label = random.choice(["neutral", "confused", "neutral"])
                conf = round(random.uniform(0.45, 0.65), 2)
            else:
                label = random.choice(["positive", "positive", "neutral"])
                conf = round(random.uniform(0.65, 0.85), 2)

            sentiment = {
                "id": str(uuid4()),
                "employee_id": emp_id,
                "sentiment": label,
                "confidence": conf,
                "topics": random.sample(["onboarding", "docs", "policy", "tools", "social"], 2),
                "created_at": days_ago_to_iso(days_ago),
            }
            supabase.table("sentiment_logs").insert(sentiment).execute()

    print(f"  ✓ Đã tạo conversations + sentiment logs")


# ============================================================================
# SEED CONTENT GAPS — tạo unanswered_questions để AI cluster
# ============================================================================

def seed_content_gaps(
    supabase: Client, code_to_id: dict, verbose: bool, dry_run: bool
):
    log("SEED CONTENT GAP CLUSTERS", level="section")

    if dry_run:
        print("  (dry-run skip)")
        return

    # Pool of employees để gán câu hỏi (không phải pre-boarding)
    eligible_emps = [
        code_to_id[code] for code, _, _, _, _, _, _, _, story in EMPLOYEES
        if story != "preboarding"
    ]

    total_questions = 0
    for topic, num_qs, priority, samples in CONTENT_GAPS:
        # Pad samples nếu thiếu (lặp lại)
        while len(samples) < num_qs:
            samples.append(samples[len(samples) % len(samples)])

        for i in range(num_qs):
            question = samples[i]
            unanswered = {
                "id": str(uuid4()),
                "employee_id": random.choice(eligible_emps),
                "conversation_id": None,
                "question_text": question,
                "reason": random.choice(["low_confidence", "no_match", "low_confidence"]),
                "confidence_score": round(random.uniform(0.15, 0.45), 2),
                "topic_cluster": topic,  # pre-clustered cho demo
                "reviewed": False,
                "created_at": days_ago_to_iso(random.randint(1, 7)),
            }
            supabase.table("unanswered_questions").insert(unanswered).execute()
            total_questions += 1

        log(f"Cluster '{topic}': {num_qs} câu hỏi (priority: {priority})", verbose)

    print(f"  ✓ Đã tạo {total_questions} unanswered questions trong {len(CONTENT_GAPS)} clusters")


# ============================================================================
# SEED PREBOARDING DOCUMENTS
# ============================================================================

def seed_preboarding_docs(
    supabase: Client, code_to_id: dict, verbose: bool, dry_run: bool
):
    log("SEED PREBOARDING DOCUMENTS", level="section")

    if dry_run:
        print("  (dry-run skip)")
        return

    DOC_TYPES = [
        "CMND/CCCD",
        "Ảnh thẻ 3x4",
        "Sổ BHXH",
        "Bằng cấp/Chứng chỉ",
        "Số tài khoản ngân hàng",
    ]

    count = 0
    for code, name, role, dept, sen, days_since_start, health, comp, story in EMPLOYEES:
        emp_id = code_to_id[code]

        for doc_type in DOC_TYPES:
            # Logic upload status:
            if story == "preboarding":
                # Pre-boarding: 60% docs đã upload, 40% missing
                status = random.choices(
                    ["uploaded", "missing", "verified"],
                    weights=[40, 40, 20],
                )[0]
            elif story == "stuck_main":
                # An: thiếu 2 docs
                status = "missing" if doc_type in ["Sổ BHXH", "Bằng cấp/Chứng chỉ"] else "verified"
            else:
                # Đã start: phần lớn verified
                status = random.choices(
                    ["verified", "uploaded", "missing"],
                    weights=[80, 15, 5],
                )[0]

            doc = {
                "id": str(uuid4()),
                "employee_id": emp_id,
                "document_type": doc_type,
                "filename": f"{code}_{doc_type.replace('/', '_').replace(' ', '_')}.pdf"
                            if status != "missing" else None,
                "storage_path": f"preboarding/{code}/{doc_type}.pdf"
                                if status != "missing" else None,
                "status": status,
                "uploaded_at": days_ago_to_iso(random.randint(1, 5))
                               if status != "missing" else None,
            }
            supabase.table("preboarding_documents").insert(doc).execute()
            count += 1

    print(f"  ✓ Đã tạo {count} preboarding documents")


# ============================================================================
# MAIN
# ============================================================================

def main():
    parser = argparse.ArgumentParser(description="Seed demo data cho AI Onboarding")
    parser.add_argument("--reset", action="store_true", default=True,
                        help="Wipe + recreate (default)")
    parser.add_argument("--no-reset", dest="reset", action="store_false",
                        help="Append thay vì wipe")
    parser.add_argument("--verbose", "-v", action="store_true",
                        help="In chi tiết từng record")
    parser.add_argument("--dry-run", action="store_true",
                        help="Chỉ print plan, không insert")
    args = parser.parse_args()

    if not SUPABASE_URL or not SUPABASE_KEY:
        print("❌ Thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_KEY trong .env")
        sys.exit(1)

    print(f"\n{'#' * 60}")
    print(f"# SEED DEMO DATA — AI ONBOARDING")
    print(f"# Today: {TODAY}")
    print(f"# Mode: {'DRY-RUN' if args.dry_run else 'LIVE'}")
    print(f"# Reset: {args.reset}")
    print(f"{'#' * 60}")

    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

    # 1. Reset
    if args.reset and not args.dry_run:
        reset_database(supabase, args.verbose)

    # 2. Employees (root — must come first)
    code_to_id = seed_employees(supabase, args.verbose, args.dry_run)

    # 3. Plans + Checklist
    seed_plans_and_checklists(supabase, code_to_id, args.verbose, args.dry_run)

    # 4. Stakeholder tasks (depends on checklist)
    seed_stakeholder_tasks(supabase, code_to_id, args.verbose, args.dry_run)

    # 5. Conversations + Sentiment (chỉ run nếu live)
    seed_conversations_and_sentiment(supabase, code_to_id, args.verbose, args.dry_run)

    # 6. Content gaps
    seed_content_gaps(supabase, code_to_id, args.verbose, args.dry_run)

    # 7. Preboarding docs
    seed_preboarding_docs(supabase, code_to_id, args.verbose, args.dry_run)

    print(f"\n{'#' * 60}")
    print(f"# ✓ HOÀN THÀNH SEED")
    print(f"{'#' * 60}")
    print(f"\nMain character: Nguyễn Văn An (NV-2026-007)")
    print(f"  - 4 task overdue (Security Training, Setup Jira, Meet buddy, HR docs)")
    print(f"  - Sentiment 7 ngày dốc xuống: 0.72 → 0.22")
    print(f"  - 4 conversations với bot, 2 cái low confidence")
    print(f"\nChart data sẵn sàng:")
    print(f"  - Bottleneck Analysis: Security Training (45%) > Setup Jira (36%) > Meet buddy (27%)")
    print(f"  - Sentiment Trend An: dốc xuống đẹp như sách giáo khoa")
    print(f"  - Content Gaps: 3 cluster lớn + 4 long tail")
    print(f"\nChạy lại: python seed_demo_data.py")
    print(f"Demo ngày 15/05 — chúc thành công! 🚀\n")


if __name__ == "__main__":
    main()
