"""
Chat API — Endpoints cho chatbot AI onboarding.

Endpoints:
- POST  /api/chat                       — Gửi tin nhắn cho chatbot
- GET   /api/chat/history/{employee_id} — Lịch sử chat của nhân viên
- POST  /api/chat/feedback              — Gửi feedback cho câu trả lời
"""

import logging

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from src.backend.database import get_supabase
from src.backend.api.deps import get_current_active_user
from src.backend.schemas import UserInfo
from src.backend.rag.graph import chatbot_graph

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/chat", tags=["Chat"])


# ─── Schemas ───


class ChatRequest(BaseModel):
    """Body cho POST /api/chat."""
    employee_id: str = Field(..., description="UUID of employee", examples=["550e8400-e29b-41d4-a716-446655440000"])
    message: str = Field(..., min_length=1, examples=["Chính sách nghỉ phép như thế nào?"])


class FeedbackRequest(BaseModel):
    """Body cho POST /api/chat/feedback."""
    message_id: str = Field(..., description="UUID of assistant message", examples=["550e8400-e29b-41d4-a716-446655440000"])
    feedback: str = Field(..., description="positive | negative", examples=["positive"])


# ─── Helpers ───


def _ok(data):
    """Standard success response."""
    return {"success": True, "data": data}


def _err(msg: str, status_code: int = 400):
    """Standard error response — returned as dict, caller sets status."""
    return {"success": False, "error": msg}


def _get_employee_checklist_context(supabase, employee_id: str) -> str:
    """Lay tong hop tien do checklist cua nhan vien de lam context cho chatbot."""
    try:
        # 1. Lay thong tin plan
        plan_res = (
            supabase.table("onboarding_plans")
            .select("id, completion_percentage, total_items, completed_items")
            .eq("employee_id", employee_id)
            .limit(1)
            .execute()
        )
        if not plan_res.data:
            return "Chưa có checklist."
            
        plan = plan_res.data[0]
        plan_id = plan["id"]
        
        # 2. Lay danh sach tasks
        items_res = (
            supabase.table("checklist_items")
            .select("title, status, owner, deadline_date")
            .eq("plan_id", plan_id)
            .order("sort_order")
            .execute()
        )
        items = items_res.data or []
        
        if not items:
            return "Checklist trống."
            
        # 3. Format ket qua
        summary = f"Tiến độ onboarding: {plan.get('completion_percentage', 0)}% ({plan.get('completed_items', 0)}/{plan.get('total_items', 0)} hoàn thành).\n"
        summary += "Danh sách các việc (Tasks):\n"
        
        for item in items:
            status_text = {
                "hoan_thanh": "✅",
                "chua_bat_dau": "⏳",
                "qua_han": "⚠️",
                "in_progress": "🔄"
            }.get(item["status"], "-")
            
            summary += f"{status_text} {item['title']} (Phụ trách: {item['owner']}, Hạn: {item.get('deadline_date', 'N/A')})\n"
            
        return summary
    except Exception as e:
        logger.warning(f"Failed to get checklist context: {e}")
        return "Không thể tải checklist hiện tại."


def _get_hr_dashboard_context(supabase) -> str:
    """Lay tong hop HR Dashboard cho HR Admin."""
    try:
        emp_res = (
            supabase.table("employees")
            .select("id, full_name, department, health_score")
            .in_("health_score", ["red", "yellow"])
            .in_("onboarding_status", ["in_progress"])
            .execute()
        )
        at_risk = emp_res.data or []
        
        if not at_risk:
            return "Hiện tại không có nhân viên nào đang gặp rủi ro cao (Red/Yellow)."
            
        summary = f"Cảnh báo: Có {len(at_risk)} nhân viên đang cần chú ý (Health score Red/Yellow):\n"
        for emp in at_risk:
            status_icon = "🔴 (Nguy hiểm - Cần can thiệp gấp)" if emp["health_score"] == "red" else "🟡 (Cảnh báo - Cần theo dõi)"
            summary += f"- {emp['full_name']} ({emp['department']}): {status_icon}\n"
            
        return summary
    except Exception as e:
        logger.warning(f"Failed to get HR context: {e}")
        return "Không thể tải dữ liệu HR Dashboard hiện tại."


def _get_conversation_history(supabase, conversation_id: str, limit: int = 6) -> list:
    """Lay lich su tro chuyen gan nhat cua conversation (khong bao gom tin nhan moi nhat cua user chua duoc insert)."""
    if not conversation_id or str(conversation_id).startswith("demo-conv-"):
        return []
    try:
        res = (
            supabase.table("chatbot_messages")
            .select("role, content, created_at")
            .eq("conversation_id", conversation_id)
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )
        messages = res.data or []
        # messages dang duoc sap xep tu moi den cu (desc=True), can dao nguoc lai de dua vao LLM
        messages.reverse()
        return [{"role": m["role"], "content": m["content"]} for m in messages]
    except Exception as e:
        logger.warning(f"Failed to get conversation history: {e}")
        return []


# ─── Endpoints ───


@router.post(
    "",
    summary="Gui tin nhan cho chatbot",
    description="Gui message va nhan phan hoi tu AI chatbot. "
                "Tu dong tao conversation moi neu chua co.",
    status_code=201,
)
async def send_message(
    body: ChatRequest,
    current_user: UserInfo = Depends(get_current_active_user),
):
    """POST /api/chat — gui tin nhan, nhan phan hoi."""
    try:
        from src.config import DEMO_MODE
        supabase = get_supabase()

        # (a) Lay employee info
        employee = None
        if DEMO_MODE and (body.employee_id.startswith("u") or body.employee_id.startswith("e")):
            logger.info(f"DEMO_MODE: using mock employee for ID {body.employee_id}")
            employee = {
                "id": body.employee_id,
                "full_name": "Demo Employee",
                "role": "Software Engineer",
                "department": "Engineering"
            }
        else:
            emp_result = (
                supabase.table("employees")
                .select("id, full_name, role, department")
                .eq("id", body.employee_id)
                .limit(1)
                .execute()
            )

            if not emp_result.data:
                return _err(f"Employee {body.employee_id} not found")
            employee = emp_result.data[0]

        # (b) Tim conversation dang mo, hoac tao moi
        conversation_id = None
        current_count = 0

        if DEMO_MODE and (body.employee_id.startswith("u") or body.employee_id.startswith("e")):
            conversation_id = f"demo-conv-{body.employee_id}"
            current_count = 0
        else:
            conv_result = (
                supabase.table("chatbot_conversations")
                .select("id, message_count")
                .eq("employee_id", body.employee_id)
                .is_("ended_at", "null")
                .limit(1)
                .execute()
            )

            if conv_result.data:
                conversation = conv_result.data[0]
                conversation_id = conversation["id"]
                current_count = conversation.get("message_count", 0) or 0
            else:
                # Tao conversation moi
                new_conv = (
                    supabase.table("chatbot_conversations")
                    .insert({
                        "employee_id": body.employee_id,
                        "channel": "web",
                        "message_count": 0,
                    })
                    .execute()
                )

                if not new_conv.data:
                    return _err("Failed to create conversation")

                conversation_id = new_conv.data[0]["id"]
                current_count = 0

        # (c) Luu user message (Skip in DEMO_MODE if conv is mock)
        if not str(conversation_id).startswith("demo-conv-"):
            supabase.table("chatbot_messages").insert({
                "conversation_id": conversation_id,
                "role": "user",
                "content": body.message,
            }).execute()

        # (d) Goi chatbot_graph (LangGraph) de lay response
        
        chat_history = _get_conversation_history(supabase, conversation_id)

        initial_state = {
            "employee_id": body.employee_id,
            "original_message": body.message,
            "chat_history": chat_history,
            "employee_context": {
                "id": employee["id"],
                "full_name": employee.get("full_name", ""),
                "role": employee.get("role", ""),
                "department": employee.get("department", ""),
                "checklist_summary": _get_employee_checklist_context(supabase, body.employee_id),
                "hr_summary": _get_hr_dashboard_context(supabase) if employee.get("role") in ["hr_admin", "hr_manager"] else None,
            },
            "actions_taken": [],
            "relevant_documents": [],
            "sources": [],
            "thought": "",
            "sentiment": "neutral",
            "final_answer": "",
            "lacks_info": False,
        }

        import time
        g_start = time.time()
        
        try:
            from langfuse.langchain import CallbackHandler
            langfuse_handler = CallbackHandler()
            callbacks = [langfuse_handler]
        except Exception as lf_err:
            logger.warning(f"Langfuse not available, tracing disabled: {lf_err}")
            callbacks = []

        final_state = await chatbot_graph.ainvoke(
            initial_state,
            config={"callbacks": callbacks}
        )
        logger.info(f"Chatbot Graph execution took {time.time() - g_start:.4f}s")

        answer = final_state.get("final_answer") or "Xin lỗi, tôi không thể trả lời câu hỏi này."
        thought = final_state.get("thought") or ""
        sentiment = final_state.get("sentiment") or "neutral"
        sources = final_state.get("sources") or []
        confidence = 1.0 if final_state.get("relevant_documents") else 0.5
        actions_taken = final_state.get("actions_taken") or []
        timings = final_state.get("timings") or {}

        # Update Langfuse trace with final results for better monitoring
        if callbacks and len(callbacks) > 0:
            try:
                handler = callbacks[0]
                trace_id = getattr(handler, "last_trace_id", None)
                lf_client = getattr(handler, "_langfuse_client", None)
                
                if trace_id and lf_client:
                    trace = lf_client.trace(id=trace_id)
                    trace.update(
                        output=answer,
                        metadata={
                            "thought": thought,
                            "sentiment": sentiment,
                            "confidence": confidence,
                            "actions_taken": actions_taken,
                            "timings": timings
                        },
                        tags=["langgraph", "thought-enabled"]
                    )
                    # Thêm observation riêng cho "Thinking Process" để hiển thị rõ trên Langfuse
                    trace.span(
                        name="Thought Process",
                        input=body.message,
                        output=thought,
                        metadata={"type": "reasoning"}
                    )
            except Exception as lf_upd_err:
                logger.warning(f"Langfuse trace update failed: {lf_upd_err}")

        # (e) Luu assistant message (Skip in DEMO_MODE if conv is mock)
        if not str(conversation_id).startswith("demo-conv-"):
            supabase.table("chatbot_messages").insert({
                "conversation_id": conversation_id,
                "role": "assistant",
                "content": answer,
                "sources": sources,
                "confidence_score": confidence,
                "actions_taken": actions_taken,
            }).execute()
            
            # (e.1) Luu sentiment
            if sentiment != "neutral":
                supabase.table("sentiment_logs").insert({
                    "employee_id": body.employee_id,
                    "conversation_id": conversation_id,
                    "sentiment": sentiment,
                    "confidence": confidence,
                    "topics": [final_state.get("intent", "general")]
                }).execute()
                
            # (f) Update message_count += 2
            supabase.table("chatbot_conversations").update({
                "message_count": current_count + 2,
            }).eq("id", conversation_id).execute()

        # (e.2) Luu unanswered_questions neu AI bi thieu thong tin (Even in DEMO_MODE)
        lacks_info = final_state.get("lacks_info", False)
        if lacks_info:
            supabase.table("unanswered_questions").insert({
                "employee_id": body.employee_id,
                "conversation_id": conversation_id if not str(conversation_id).startswith("demo-conv") else None,
                "question_text": body.message,
                "reason": "no_match",
                "confidence_score": confidence
            }).execute()

        return _ok({
            "answer": answer,
            "thought": thought,
            "sources": sources,
            "confidence": confidence,
            "actions_taken": actions_taken,
            "conversation_id": conversation_id,
            "timings": timings,
        })

    except Exception as e:
        import traceback
        err_msg = traceback.format_exc()
        logger.error(f"Chat error: {err_msg}")
        return _err(err_msg)


@router.post(
    "/slack",
    summary="Chat tu Slack bot (internal, khong auth)",
    description="Endpoint noi bo cho Slack bot goi. Khong yeu cau JWT. "
                "Chi nen goi tu localhost.",
    status_code=201,
)
async def send_message_slack(body: ChatRequest):
    """POST /api/chat/slack — nhan message tu Slack bot, khong can auth."""
    try:
        supabase = get_supabase()

        # (a) Lay employee info
        emp_result = (
            supabase.table("employees")
            .select("id, full_name, role, department")
            .eq("id", body.employee_id)
            .limit(1)
            .execute()
        )

        if not emp_result.data:
            return _err(f"Employee {body.employee_id} not found")

        employee = emp_result.data[0]

        # (b) Tim conversation dang mo (channel=slack), hoac tao moi
        conv_result = (
            supabase.table("chatbot_conversations")
            .select("id, message_count")
            .eq("employee_id", body.employee_id)
            .eq("channel", "slack")
            .is_("ended_at", "null")
            .limit(1)
            .execute()
        )

        if conv_result.data:
            conversation = conv_result.data[0]
            conversation_id = conversation["id"]
            current_count = conversation.get("message_count", 0) or 0
        else:
            new_conv = (
                supabase.table("chatbot_conversations")
                .insert({
                    "employee_id": body.employee_id,
                    "channel": "slack",
                    "message_count": 0,
                })
                .execute()
            )

            if not new_conv.data:
                return _err("Failed to create conversation")

            conversation_id = new_conv.data[0]["id"]
            current_count = 0

        # (c) Luu user message
        supabase.table("chatbot_messages").insert({
            "conversation_id": conversation_id,
            "role": "user",
            "content": body.message,
        }).execute()

        # (d) Goi chatbot_graph (LangGraph)
        import time
        g_start = time.time()
        
        chat_history = _get_conversation_history(supabase, conversation_id)

        initial_state = {
            "employee_id": body.employee_id,
            "original_message": body.message,
            "chat_history": chat_history,
            "employee_context": {
                "id": employee["id"],
                "full_name": employee.get("full_name", ""),
                "role": employee.get("role", ""),
                "department": employee.get("department", ""),
                "checklist_summary": _get_employee_checklist_context(supabase, body.employee_id),
                "hr_summary": _get_hr_dashboard_context(supabase) if employee.get("role") in ["hr_admin", "hr_manager"] else None,
            },
            "actions_taken": [],
            "relevant_documents": [],
            "sources": [],
            "thought": "",
            "sentiment": "neutral",
            "final_answer": "",
            "lacks_info": False,
        }

        try:
            from langfuse.langchain import CallbackHandler
            langfuse_handler = CallbackHandler()
            callbacks = [langfuse_handler]
        except Exception as lf_err:
            logger.warning(f"Langfuse not available, tracing disabled: {lf_err}")
            callbacks = []

        final_state = await chatbot_graph.ainvoke(
            initial_state,
            config={"callbacks": callbacks}
        )
        logger.info(f"Slack chat — Graph execution took {time.time() - g_start:.4f}s")

        answer = final_state.get("final_answer") or "Xin lỗi, tôi không thể trả lời câu hỏi này."
        sources = final_state.get("sources") or []
        confidence = 1.0 if final_state.get("relevant_documents") else 0.5
        actions_taken = final_state.get("actions_taken") or []

        # (e) Luu assistant message
        supabase.table("chatbot_messages").insert({
            "conversation_id": conversation_id,
            "role": "assistant",
            "content": answer,
            "sources": sources,
            "confidence_score": confidence,
            "actions_taken": actions_taken,
        }).execute()
        
        # (e.1) Luu sentiment
        sentiment = final_state.get("sentiment") or "neutral"
        if sentiment != "neutral":
            supabase.table("sentiment_logs").insert({
                "employee_id": body.employee_id,
                "conversation_id": conversation_id,
                "sentiment": sentiment,
                "confidence": confidence,
                "topics": [final_state.get("intent", "general")]
            }).execute()

        # (e.2) Luu unanswered_questions neu AI bi thieu thong tin
        lacks_info = final_state.get("lacks_info", False)
        if lacks_info:
            supabase.table("unanswered_questions").insert({
                "employee_id": body.employee_id,
                "conversation_id": conversation_id,
                "question_text": body.message,
                "reason": "no_match",
                "confidence_score": confidence
            }).execute()

        # (f) Update message_count += 2
        supabase.table("chatbot_conversations").update({
            "message_count": current_count + 2,
        }).eq("id", conversation_id).execute()

        return _ok({
            "answer": answer,
            "sources": sources,
            "confidence": confidence,
            "actions_taken": actions_taken,
            "conversation_id": conversation_id,
        })

    except Exception as e:
        logger.error(f"Slack chat error: {e}")
        return _err(str(e))


@router.get(
    "/history/{employee_id}",
    summary="Lich su chat",
    description="Lay lich su conversations va messages cua nhan vien. "
                "Limit 50 messages gan nhat.",
)
async def get_chat_history(
    employee_id: str,
    current_user: UserInfo = Depends(get_current_active_user),
):
    """GET /api/chat/history/{employee_id} — lich su chat."""
    from fastapi import HTTPException
    if current_user.id != employee_id and current_user.vai_tro != "system_bot":
        raise HTTPException(status_code=403, detail="Không có quyền xem nội dung chat của người khác")

    try:
        from src.config import DEMO_MODE
        supabase = get_supabase()

        if DEMO_MODE and (employee_id.startswith("u") or employee_id.startswith("e")):
            logger.info(f"DEMO_MODE: returning empty history for mock ID {employee_id}")
            return _ok({"conversations": []})

        # Lay conversations cua employee
        conv_result = (
            supabase.table("chatbot_conversations")
            .select("id, started_at, ended_at, message_count")
            .eq("employee_id", employee_id)
            .order("started_at", desc=True)
            .execute()
        )

        conversations = conv_result.data or []

        # Lay messages cho moi conversation
        for conv in conversations:
            msg_result = (
                supabase.table("chatbot_messages")
                .select("id, role, content, sources, created_at")
                .eq("conversation_id", conv["id"])
                .order("created_at")
                .limit(50)
                .execute()
            )
            conv["messages"] = msg_result.data or []

        return _ok({"conversations": conversations})

    except Exception as e:
        logger.error(f"Chat history error: {e}")
        return _err(str(e))


@router.post(
    "/feedback",
    summary="Gui feedback cho cau tra loi",
    description="Danh gia cau tra loi cua chatbot la positive/negative. "
                "Neu negative, tu dong luu vao unanswered_questions.",
)
async def submit_feedback(
    body: FeedbackRequest,
    current_user: UserInfo = Depends(get_current_active_user),
):
    """POST /api/chat/feedback — ghi nhan feedback."""
    try:
        supabase = get_supabase()

        # Validate feedback value
        if body.feedback not in ("positive", "negative"):
            return _err("feedback must be 'positive' or 'negative'")

        # Update feedback tren message
        msg_result = (
            supabase.table("chatbot_messages")
            .update({"feedback": body.feedback})
            .eq("id", body.message_id)
            .execute()
        )

        if not msg_result.data:
            return _err(f"Message {body.message_id} not found")

        msg = msg_result.data[0]

        # Neu negative → luu vao unanswered_questions
        if body.feedback == "negative":
            conversation_id = msg["conversation_id"]

            # Lay conversation de biet employee_id
            conv_result = (
                supabase.table("chatbot_conversations")
                .select("employee_id")
                .eq("id", conversation_id)
                .limit(1)
                .execute()
            )

            employee_id = conv_result.data[0]["employee_id"] if conv_result.data else None

            # Lay message user truoc do (cau hoi goc)
            prev_msg_result = (
                supabase.table("chatbot_messages")
                .select("content")
                .eq("conversation_id", conversation_id)
                .eq("role", "user")
                .lt("created_at", msg["created_at"])
                .order("created_at", desc=True)
                .limit(1)
                .execute()
            )

            question_text = (
                prev_msg_result.data[0]["content"]
                if prev_msg_result.data
                else msg.get("content", "")
            )

            # Insert unanswered_questions
            supabase.table("unanswered_questions").insert({
                "employee_id": employee_id,
                "conversation_id": conversation_id,
                "question_text": question_text,
                "reason": "negative_feedback",
                "confidence_score": msg.get("confidence_score"),
            }).execute()

        return _ok({"message": "Đã ghi nhận phản hồi"})

    except Exception as e:
        logger.error(f"Feedback error: {e}")
        return _err(str(e))
