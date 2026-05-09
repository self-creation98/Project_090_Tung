"""
Notifications API — In-app notifications for HR Dashboard.

Notification types:
- Personal:   employee_id = UUID, target_role = NULL  → chỉ employee đó thấy
- Role-based: employee_id = NULL, target_role = 'hr_admin' → tất cả HR Admin thấy
- Broadcast:  employee_id = NULL, target_role = NULL  → tất cả user thấy

Read tracking:
- Personal notifications: dùng cột `read` trực tiếp trên bảng notifications
- Shared notifications (role/broadcast): dùng bảng notification_reads

Endpoints:
- GET  /api/notifications          — Lấy danh sách thông báo cho user hiện tại
- PUT  /api/notifications/{id}/read — Đánh dấu 1 thông báo đã đọc
- PUT  /api/notifications/read-all  — Đánh dấu tất cả đã đọc
"""

import logging
import re
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status

from src.backend.database import get_supabase
from src.backend.api.deps import get_current_active_user
from src.backend.schemas import UserInfo

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])

_UUID_RE = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", re.I)


async def _resolve_employee_id(supabase, user: UserInfo) -> str | None:
    """
    Resolve real employee UUID.
    In demo mode, user.id may be a non-UUID string like 'demo-user-001'.
    Fall back to looking up the employee by email.
    """
    if _UUID_RE.match(user.id):
        return user.id

    # Fallback: lookup by email
    try:
        result = (
            supabase.table("employees")
            .select("id")
            .eq("email", user.email)
            .limit(1)
            .execute()
        )
        if result.data:
            return result.data[0]["id"]
    except Exception as e:
        logger.warning(f"Employee lookup by email failed: {e}")

    return None


# ─── GET /api/notifications ───


@router.get(
    "",
    summary="Lấy danh sách thông báo",
    description="Trả về danh sách thông báo cho user đang đăng nhập. "
                "Bao gồm: thông báo cá nhân, theo vai trò, và broadcast.",
)
async def get_notifications(
    current_user: UserInfo = Depends(get_current_active_user),
):
    """
    Lấy tối đa 50 thông báo gần nhất cho user hiện tại.
    Bao gồm 3 loại:
      - Personal: employee_id = user.id
      - Role-based: target_role = user.vai_tro
      - Broadcast: employee_id IS NULL AND target_role IS NULL
    """
    try:
        supabase = get_supabase()

        employee_id = await _resolve_employee_id(supabase, current_user)
        if not employee_id:
            return {"success": True, "data": [], "unread_count": 0}

        role = current_user.vai_tro

        # Use PostgREST .or() filter to get all 3 types
        # employee_id.eq.{id}  → personal
        # target_role.eq.{role} → role-based (employee_id is null)
        # and(employee_id.is.null,target_role.is.null) → broadcast
        or_filter = (
            f"employee_id.eq.{employee_id},"
            f"target_role.eq.{role},"
            f"and(employee_id.is.null,target_role.is.null)"
        )

        result = (
            supabase.table("notifications")
            .select("id, employee_id, target_role, title, message, category, read, created_at")
            .or_(or_filter)
            .order("created_at", desc=True)
            .limit(50)
            .execute()
        )

        notifications = result.data or []

        # For shared notifications (role-based & broadcast),
        # check notification_reads to determine if user has read them
        shared_ids = [
            n["id"] for n in notifications
            if n.get("employee_id") is None
        ]

        read_set = set()
        if shared_ids:
            reads_result = (
                supabase.table("notification_reads")
                .select("notification_id")
                .eq("employee_id", employee_id)
                .in_("notification_id", shared_ids)
                .execute()
            )
            read_set = {r["notification_id"] for r in (reads_result.data or [])}

        # Build final list with correct read status
        final = []
        for n in notifications:
            is_personal = n.get("employee_id") is not None
            if is_personal:
                # Personal: use the `read` column directly
                is_read = n.get("read", False)
            else:
                # Shared: check notification_reads table
                is_read = n["id"] in read_set

            final.append({
                "id": n["id"],
                "title": n["title"],
                "message": n["message"],
                "category": n.get("category", "info"),
                "read": is_read,
                "created_at": n["created_at"],
            })

        unread_count = sum(1 for n in final if not n["read"])

        return {
            "success": True,
            "data": final,
            "unread_count": unread_count,
        }

    except Exception as e:
        logger.error(f"Get notifications error: {e}")
        return {"success": False, "error": str(e)}


# ─── PUT /api/notifications/read-all ───
# NOTE: This route MUST be registered BEFORE the /{notification_id}/read route
#       to avoid FastAPI interpreting "read-all" as a {notification_id} parameter.


@router.put(
    "/read-all",
    summary="Đánh dấu tất cả đã đọc",
    description="Đánh dấu tất cả thông báo chưa đọc của user thành đã đọc.",
)
async def mark_all_as_read(
    current_user: UserInfo = Depends(get_current_active_user),
):
    """Đánh dấu tất cả thông báo của user là đã đọc."""
    try:
        supabase = get_supabase()

        employee_id = await _resolve_employee_id(supabase, current_user)
        if not employee_id:
            return {"success": True, "message": "Không tìm thấy user"}

        # 1. Mark personal notifications as read
        supabase.table("notifications").update({
            "read": True,
        }).eq("employee_id", employee_id).eq("read", False).execute()

        # 2. For shared notifications, insert into notification_reads
        role = current_user.vai_tro
        or_filter = (
            f"target_role.eq.{role},"
            f"and(employee_id.is.null,target_role.is.null)"
        )
        shared_result = (
            supabase.table("notifications")
            .select("id")
            .or_(or_filter)
            .execute()
        )
        shared_ids = [n["id"] for n in (shared_result.data or [])]

        if shared_ids:
            # Find which ones are already read
            already_read = (
                supabase.table("notification_reads")
                .select("notification_id")
                .eq("employee_id", employee_id)
                .in_("notification_id", shared_ids)
                .execute()
            )
            already_set = {r["notification_id"] for r in (already_read.data or [])}

            # Insert read receipts for unread shared notifications
            new_reads = [
                {"notification_id": sid, "employee_id": employee_id}
                for sid in shared_ids if sid not in already_set
            ]
            if new_reads:
                supabase.table("notification_reads").insert(new_reads).execute()

        return {"success": True, "message": "Đã đánh dấu tất cả đã đọc"}

    except Exception as e:
        logger.error(f"Mark all as read error: {e}")
        return {"success": False, "error": str(e)}


# ─── PUT /api/notifications/{notification_id}/read ───


@router.put(
    "/{notification_id}/read",
    summary="Đánh dấu 1 thông báo đã đọc",
    description="Đánh dấu 1 thông báo cụ thể thành đã đọc.",
)
async def mark_as_read(
    notification_id: str,
    current_user: UserInfo = Depends(get_current_active_user),
):
    """Đánh dấu 1 thông báo là đã đọc."""
    try:
        supabase = get_supabase()

        employee_id = await _resolve_employee_id(supabase, current_user)
        if not employee_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User không tồn tại")

        # Fetch the notification
        notif = (
            supabase.table("notifications")
            .select("id, employee_id, target_role")
            .eq("id", notification_id)
            .limit(1)
            .execute()
        )

        if not notif.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Thông báo không tồn tại",
            )

        n = notif.data[0]
        is_personal = n.get("employee_id") is not None

        if is_personal:
            # Personal: verify ownership and update `read` column
            if n["employee_id"] != employee_id:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Thông báo không thuộc về bạn",
                )
            supabase.table("notifications").update({
                "read": True,
            }).eq("id", notification_id).execute()
        else:
            # Shared: insert read receipt (upsert to avoid duplicates)
            supabase.table("notification_reads").upsert({
                "notification_id": notification_id,
                "employee_id": employee_id,
            }).execute()

        return {"success": True, "message": "Đã đánh dấu đã đọc"}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Mark as read error: {e}")
        return {"success": False, "error": str(e)}
