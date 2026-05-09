import { useEffect, useState } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Avatar, Badge, Btn, Card, Spinner } from "../components/common";
import { roleIs, statusColorMap, statusLabel } from "../utils/role";
import { Users, Lightbulb, Activity, Bell, AlertTriangle, Send, BellRing, MessageCircle, ArrowUpRight, UsersRound, Clock, CalendarClock, CheckCircle2, AlertCircle, ClipboardList, UserCog, Plus } from "lucide-react";

export const DashboardPage = ({ user, toast, onNav }) => {
    const isManager = roleIs(user, "quan_ly");
    if (isManager) return <ManagerDashboard user={user} toast={toast} onNav={onNav} />;
    return <HRDashboard user={user} toast={toast} onNav={onNav} />;
};

const HRDashboard = ({ user, toast, onNav }) => {
    const [stats, setStats] = useState(null);
    const [reminderStats, setReminderStats] = useState(null);
    const [atRiskEmployees, setAtRiskEmployees] = useState([]);
    const [contentGaps, setContentGaps] = useState([]);
    const [bottlenecks, setBottlenecks] = useState([]);
    const [copilotSummary, setCopilotSummary] = useState(null);
    const [copilotLoading, setCopilotLoading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [runningReminder, setRunningReminder] = useState(false);
    const [actionLoading, setActionLoading] = useState({});

    const doAction = async (empId, action) => {
        setActionLoading(p => ({ ...p, [`${empId}_${action}`]: true }));
        let res;
        if (action === "checkin") res = await apiClient.scheduleCheckin(empId);
        else if (action === "reminder") res = await apiClient.sendReminder(empId);
        setActionLoading(p => ({ ...p, [`${empId}_${action}`]: false }));

        const msgs = { checkin: "📅 Đã đặt lịch check-in và tạo checklist item", reminder: "📲 Đã gửi nhắc nhở trực tiếp cho nhân viên" };
        if (res?.success) {
            toast(res.data.message || msgs[action], "info");
            loadDashboardData(false);
        } else {
            toast(res?.error || "Lỗi khi thực hiện action", "error");
        }
    };

    const loadDashboardData = async (showSpinner = true) => {
        if (showSpinner) setLoading(true);
            const dashRes = await apiClient.getDashboardHR();

            let targetEmployeeIdForCopilot = null;

            if (dashRes.success && dashRes.data) {
                const data = dashRes.data;
                if (data.overview) setStats(data.overview);
                if (data.reminder_stats) setReminderStats(data.reminder_stats);

                if (data.employees) {
                    const employees = data.employees || [];
                    const atRisk = employees
                        .filter(e => e.health_score && e.health_score !== "green")
                        .sort((a, b) => {
                            if (a.health_score === "red" && b.health_score !== "red") return -1;
                            if (a.health_score !== "red" && b.health_score === "red") return 1;
                            return 0;
                        });
                    setAtRiskEmployees(atRisk);

                    if (atRisk.length > 0) {
                        targetEmployeeIdForCopilot = atRisk[0].id;
                    } else if (employees.length > 0) {
                        targetEmployeeIdForCopilot = employees[0].id;
                    }
                }

                if (data.content_gaps) setContentGaps(data.content_gaps.clusters || []);
                if (data.bottlenecks) setBottlenecks(data.bottlenecks || []);
            }

        if (showSpinner) setLoading(false);

        if (targetEmployeeIdForCopilot) {
            setCopilotLoading(true);
            const copilotRes = await apiClient.req("POST", "/api/analytics/copilot", { employee_id: targetEmployeeIdForCopilot });
            if (copilotRes.success) setCopilotSummary(copilotRes.data);
            setCopilotLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const handleRunReminders = async () => {
        setRunningReminder(true);
        const res = await apiClient.runReminders();
        setRunningReminder(false);
        if (res.success) {
            toast(`✅ Đã chạy reminders: ${res.data.reminders_sent} tin nhắn gửi đi`, "success");
            loadDashboardData(false);
        } else {
            toast(res.error || "Lỗi khi chạy reminders", "error");
        }
    };

    const MetricCard = ({ label, value, sublabel, children, icon: Icon, iconClass }) => (
        <Card style={{ textAlign: "center", padding: "18px 14px", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative" }}>
            {Icon && <div style={{ position: "absolute", top: 12, right: 12, opacity: 0.4 }}><Icon size={20} className={iconClass || "text-violet-500"} strokeWidth={2} /></div>}
            <div className="kpi-number">{value}</div>
            <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: C.textMid, marginTop: 8 }}>{label}</div>
            {sublabel && <div style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: C.textLight, marginTop: 3 }}>{sublabel}</div>}
            {children}
        </Card>
    );

    if (loading) return <div style={{ padding: 60, textAlign: "center", color: C.textLight }}>Đang tải dữ liệu dashboard...</div>;

    const s = stats || {};
    const rs = reminderStats || {};
    const healthDist = s.health_distribution || { green: 0, yellow: 0, red: 0 };
    const totalHealth = healthDist.green + healthDist.yellow + healthDist.red;

    return (
        <div style={{ animation: "fadeIn .2s ease", margin: "-26px -26px 0", padding: "26px", background: "transparent", minHeight: "calc(100vh - 52px)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -150, right: -100, width: 500, height: 500, background: "radial-gradient(circle, rgba(124,124,247,0.06) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }} />
            <div style={{ position: "absolute", bottom: -150, left: -100, width: 500, height: 500, background: "radial-gradient(circle, rgba(126,232,232,0.06) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }} />
            <div style={{ position: "relative", zIndex: 1 }}>
                <div style={{ padding: "0 0 24px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                        <h1 style={{ fontSize: 'calc(28px * var(--text-scale, 1))', fontWeight: 800, letterSpacing: "-0.025em", margin: 0, lineHeight: 1.1, color: C.text }}>Bảng điều khiển HR</h1>
                        <p style={{ color: C.textMid, fontSize: 'calc(13px * var(--text-scale, 1))', marginTop: 6 }}>Xin chào {user?.vai_tro === "hr_admin" ? "chị Lan" : user?.full_name} · {new Date().toLocaleDateString("vi-VN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                    </div>

                </div>

                {/* ROW 1: KPI Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(calc(140px * var(--text-scale, 1)), 1fr))", gap: 12, marginBottom: 22 }}>
                    <MetricCard label="Tổng onboarding" value={s.total_onboarding ?? 0} icon={UsersRound} iconClass="text-violet-500">
                        {totalHealth > 0 && (
                            <div style={{ display: "flex", height: 6, width: "100%", marginTop: 10, borderRadius: 4, overflow: "hidden", background: C.navyFaint }}>
                                <div style={{ width: `${(healthDist.green / totalHealth) * 100}%`, background: C.successMid }} title={`Bình thường: ${healthDist.green}`} />
                                <div style={{ width: `${(healthDist.yellow / totalHealth) * 100}%`, background: C.warn }} title={`Cần lưu ý: ${healthDist.yellow}`} />
                                <div style={{ width: `${(healthDist.red / totalHealth) * 100}%`, background: C.danger }} title={`Rủi ro: ${healthDist.red}`} />
                            </div>
                        )}
                    </MetricCard>
                    <MetricCard label="Đang thực hiện" value={(s.status_distribution?.in_progress ?? 0)} sublabel="đang xử lý" icon={Clock} iconClass="text-blue-500" />
                    <MetricCard label="Chuẩn bị onboarding" value={(s.status_distribution?.pre_boarding ?? 0)} sublabel="Hồ sơ" icon={CalendarClock} iconClass="text-orange-500" />
                    <MetricCard label="Đã hoàn thành" value={s.completed_this_month ?? 0} sublabel="tháng này" icon={CheckCircle2} iconClass="text-emerald-500" />
                    <MetricCard
                        label="Cần xử lý gấp"
                        value={s.at_risk_count ?? 0}
                        sublabel={s.at_risk_count > 0 ? "health_score = đỏ" : "Tất cả ổn định"}
                        icon={AlertCircle}
                        iconClass={s.at_risk_count > 0 ? "text-red-500" : "text-emerald-500"}
                    />
                </div>

                {/* ROW 2: HR COPILOT HERO SECTION */}
                {copilotLoading ? (
                    <Card style={{ marginBottom: 22, background: "linear-gradient(135deg, #7C7CF7 0%, #7EE8E8 100%)", color: C.white, padding: 24, border: "none", position: "relative", overflow: "hidden", boxShadow: "0 12px 30px -10px rgba(124,124,247,0.4)", minHeight: 140 }}>
                        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)", backgroundSize: "16px 16px", opacity: 0.5, pointerEvents: "none" }} />
                        <div style={{ position: "absolute", top: -20, right: -20, fontSize: 'calc(120px * var(--text-scale, 1))', opacity: 0.15, pointerEvents: "none", transform: "rotate(10deg)" }}>🤖</div>
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 20, position: "relative", zIndex: 1 }}>
                            <div style={{ width: 52, height: 52, borderRadius: 16, background: "rgba(255,255,255,0.2)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 'calc(26px * var(--text-scale, 1))', flexShrink: 0, boxShadow: "0 8px 24px rgba(0,0,0,0.1)", position: "relative" }}>
                                <span style={{ animation: "pulse 1.5s infinite" }}>⏳</span>
                            </div>
                            <div style={{ flex: 1, paddingTop: 6 }}>
                                <div style={{ height: 20, width: 150, background: "rgba(255,255,255,0.3)", borderRadius: 4, marginBottom: 16, animation: "pulse 1.5s infinite" }} />
                                <div style={{ height: 12, width: "80%", background: "rgba(255,255,255,0.2)", borderRadius: 4, marginBottom: 8, animation: "pulse 1.5s infinite" }} />
                                <div style={{ height: 12, width: "60%", background: "rgba(255,255,255,0.2)", borderRadius: 4, animation: "pulse 1.5s infinite" }} />
                            </div>
                        </div>
                    </Card>
                ) : copilotSummary && (
                    <Card style={{ marginBottom: 22, background: "linear-gradient(135deg, #7C7CF7 0%, #7EE8E8 100%)", color: C.white, padding: 24, border: "none", position: "relative", overflow: "hidden", boxShadow: "0 12px 30px -10px rgba(124,124,247,0.4)" }}>
                        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)", backgroundSize: "16px 16px", opacity: 0.5, pointerEvents: "none" }} />
                        <div style={{ position: "absolute", top: -20, right: -20, fontSize: 'calc(120px * var(--text-scale, 1))', opacity: 0.15, pointerEvents: "none", transform: "rotate(10deg)" }}>🤖</div>
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 20, position: "relative", zIndex: 1 }}>
                            <div style={{ width: 52, height: 52, borderRadius: 16, background: "rgba(255,255,255,0.2)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 'calc(26px * var(--text-scale, 1))', flexShrink: 0, boxShadow: "0 8px 24px rgba(0,0,0,0.1)", position: "relative" }}>
                                ✨
                                <span style={{ position: "absolute", top: -4, right: -4, fontSize: 'calc(14px * var(--text-scale, 1))', animation: "pulse 1.5s infinite" }}>✨</span>
                                <span style={{ position: "absolute", bottom: -2, left: -4, fontSize: 'calc(10px * var(--text-scale, 1))', animation: "pulse 2s infinite" }}>⭐</span>
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                                    <h3 style={{ fontSize: 'calc(18px * var(--text-scale, 1))', fontWeight: 800, margin: 0 }}>Trợ lý HR</h3>
                                    <Badge size="xs" color={copilotSummary.priority === "high" ? "red" : copilotSummary.priority === "medium" ? "yellow" : "green"} style={{ border: "none", fontWeight: 800 }}>{copilotSummary.priority.toUpperCase()} PRIORITY</Badge>
                                </div>

                                {copilotSummary.risk_factors && copilotSummary.risk_factors.length > 0 ? (
                                    <>
                                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                                            <AlertTriangle size={18} className="text-amber-300" strokeWidth={2.5} />
                                            <p style={{ fontSize: 'calc(15px * var(--text-scale, 1))', fontWeight: 700, color: "rgba(255,255,255,0.95)", margin: 0 }}>
                                                Nhân viên {copilotSummary.employee_name} cần can thiệp gấp:
                                            </p>
                                        </div>
                                        <ul style={{ fontSize: 'calc(14px * var(--text-scale, 1))', lineHeight: 1.6, marginBottom: 16, color: "rgba(255,255,255,0.85)", margin: "0 0 16px 0", paddingLeft: 20 }}>
                                            {copilotSummary.risk_factors.map((rf, idx) => (
                                                <li key={idx} style={{ marginBottom: 4 }}>{rf}</li>
                                            ))}
                                        </ul>
                                    </>
                                ) : (
                                    <p style={{ fontSize: 'calc(15px * var(--text-scale, 1))', lineHeight: 1.5, marginBottom: 16, color: "rgba(255,255,255,0.9)" }}>
                                        {copilotSummary.summary}
                                    </p>
                                )}
                                <div style={{ display: "flex", gap: 10 }}>
                                    {copilotSummary.suggested_actions?.map((action, i) => (
                                        <button key={i} onClick={() => {
                                            const type = action.type;
                                            if (type === "send_reminder") doAction(copilotSummary.employee_id, "reminder");
                                            else if (type === "schedule_checkin") doAction(copilotSummary.employee_id, "checkin");
                                            else toast("Chức năng đang được phát triển!", "info");
                                        }} style={{ padding: "8px 16px", borderRadius: 8, background: i === 0 ? C.bgCard : "rgba(255,255,255,0.1)", color: i === 0 ? C.navy : C.bgCard, border: "none", fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 700, cursor: "pointer", transition: "all .2s ease", display: "flex", alignItems: "center", gap: 6 }} onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)" }} onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none" }}>
                                            {action.type === "escalate_it" ? <Bell size={14} /> : action.type === "send_reminder" ? <Send size={14} /> : <MessageCircle size={14} />}
                                            {action.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Card>
                )}

                {/* ROW 3: Two Columns (At Risk & Content Gaps) */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(calc(350px * var(--text-scale, 1)), 1fr))", gap: 16, marginBottom: 22 }}>
                    <Card>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                            <h2 className="section-title">
                                <div className="icon-wrap">
                                    <Users className="text-violet-600" size={18} />
                                </div>
                                <span>Nhân viên cần chú ý</span>
                            </h2>
                            <Badge size="xs" color="blue">{atRiskEmployees.length}</Badge>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {atRiskEmployees.length === 0 && (
                                <div style={{ textAlign: "center", padding: "20px 16px", background: C.bg, borderRadius: 8, border: `1px dashed ${C.border}` }}>
                                    <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.navy, fontWeight: 600, marginBottom: 8 }}>Mọi việc đều đang tiến triển tốt!</p>
                                    <Btn size="sm" variant="secondary" onClick={() => toast("Tính năng xem checklist mẫu đang phát triển!")}>
                                        <ClipboardList size={14} /> Xem checklist mẫu
                                    </Btn>
                                </div>
                            )}
                            {atRiskEmployees.map(emp => (
                                <div key={emp.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: emp.health_score === "red" ? C.dangerBg : C.warnBg, borderRadius: 10, border: `1px solid ${emp.health_score === "red" ? C.dangerBorder : C.warnBorder}`, transition: "all .2s", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.transform = "translateX(2px)"} onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                                    <Avatar name={emp.full_name} size={36} />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{emp.full_name}</p>
                                        <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}><span style={{ textTransform: "capitalize" }}>{emp.department}</span> · {emp.completion_percentage ?? 0}% hoàn thành</p>
                                    </div>
                                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                                        <Badge color={statusColorMap(emp.health_score)}>{statusLabel(emp.health_score)}</Badge>
                                        <div style={{ display: "flex", gap: 4 }}>
                                            <button disabled={actionLoading[`${emp.id}_reminder`]} onClick={() => doAction(emp.id, "reminder")} style={{ background: C.bgCard, border: `1px solid ${C.border}`, padding: "4px 8px", borderRadius: 4, fontSize: 'calc(11px * var(--text-scale, 1))', fontWeight: 600, cursor: actionLoading[`${emp.id}_reminder`] ? "wait" : "pointer", color: C.navy, display: "flex", alignItems: "center", gap: 4, opacity: actionLoading[`${emp.id}_reminder`] ? 0.7 : 1 }}>
                                                {actionLoading[`${emp.id}_reminder`] ? <Spinner size={12} /> : <BellRing size={12} strokeWidth={2} />} Nhắc nhở
                                            </button>
                                            <button disabled={actionLoading[`${emp.id}_checkin`]} onClick={() => doAction(emp.id, "checkin")} style={{ background: C.bgCard, border: `1px solid ${C.border}`, padding: "4px 8px", borderRadius: 4, fontSize: 'calc(11px * var(--text-scale, 1))', fontWeight: 600, cursor: actionLoading[`${emp.id}_checkin`] ? "wait" : "pointer", color: C.navy, display: "flex", alignItems: "center", gap: 4, opacity: actionLoading[`${emp.id}_checkin`] ? 0.7 : 1 }}>
                                                {actionLoading[`${emp.id}_checkin`] ? <Spinner size={12} /> : <ArrowUpRight size={12} strokeWidth={2} />} Giao việc
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                            <h2 className="section-title">
                                <div className="icon-wrap amber">
                                    <Lightbulb className="text-amber-500" size={18} />
                                </div>
                                <span>Lỗ hổng tài liệu</span>
                            </h2>
                            <Badge size="xs" color="yellow">{contentGaps.length} chủ đề</Badge>
                        </div>
                        <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textLight, marginBottom: 12 }}>Các câu hỏi AI không trả lời được tuần này</p>
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            {contentGaps.length === 0 && <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textLight, textAlign: "center", padding: 16 }}>Chưa có content gap nào được ghi nhận.</p>}
                            {contentGaps.slice(0, 3).map((gap, i) => (
                                <div key={i} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, background: C.bg }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                                        <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 700, color: C.navy }}>{gap.topic}</p>
                                        <Badge size="xs" color="gray">{gap.question_count} câu hỏi</Badge>
                                    </div>
                                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                        {gap.sample_questions?.slice(0, 2).map((q, j) => (
                                            <div key={j} style={{ fontSize: 'calc(11px * var(--text-scale, 1))', background: C.navyFaint, padding: "8px 12px", borderRadius: 8, color: C.textMid, lineHeight: 1.4 }}>"{q}"</div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* ROW 4: Bottleneck */}
                <Card style={{ marginBottom: 22 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                        <h2 className="section-title">
                            <div className="icon-wrap blue">
                                <Activity className="text-blue-600" size={18} />
                            </div>
                            <span>Điểm nghẽn quy trình</span>
                        </h2>
                        <Badge size="xs" color="red">{bottlenecks.length} điểm nghẽn</Badge>
                    </div>
                    {bottlenecks.length === 0 ? (
                        <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textLight, padding: 12 }}>Quy trình đang mượt mà, không có điểm nghẽn.</p>
                    ) : (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(calc(300px * var(--text-scale, 1)), 1fr))", gap: 12 }}>
                            {bottlenecks.slice(0, 3).map((b, i) => (
                                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: 10 }}>
                                    <div style={{ width: 40, height: 40, borderRadius: 8, background: C.bgCard, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <AlertTriangle size={20} className="text-amber-500" strokeWidth={2} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 700, color: C.danger }}>{b.task_name}</p>
                                        <p style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: C.textMid, marginTop: 2 }}>{b.affected_employees} NV đang kẹt · Trễ TB: {b.avg_overdue_days} ngày</p>
                                    </div>
                                    <Badge color="red" size="xs">Phụ trách: {b.owner}</Badge>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>

                {/* ROW 5: Static Info (Scaled down) */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16, marginBottom: 22 }}>
                    <Card>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                            <h2 className="section-title">
                                <div className="icon-wrap orange">
                                    <Bell className="text-orange-500" size={18} />
                                </div>
                                <span>Hệ thống tự động nhắc nhở (Reminders)</span>
                            </h2>
                            <Btn size="xs" variant="secondary" onClick={handleRunReminders} loading={runningReminder}>Kích hoạt thủ công</Btn>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                            {[{ label: "Cấp 1 (<48h)", today: rs.today?.tier1 ?? 0, total: rs.total?.tier1 ?? 0, c: C.info }, { label: "Cấp 2 (quản lý)", today: rs.today?.tier2 ?? 0, total: rs.total?.tier2 ?? 0, c: C.warn }, { label: "Cấp 3 (HR cảnh báo)", today: rs.today?.tier3 ?? 0, total: rs.total?.tier3 ?? 0, c: C.danger }].map(r => (
                                <div key={r.label} onClick={() => onNav?.('reminders')} style={{ background: C.navyFaint, borderRadius: 8, padding: "12px", display: "flex", flexDirection: "column", gap: 8, cursor: "pointer", transition: "transform 0.2s" }} onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"} onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                                    <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.navy, fontWeight: 700, margin: 0, textAlign: "center" }}>{r.label}</p>
                                    <div style={{ display: "flex", flexDirection: "column", background: "white", borderRadius: 6, padding: "12px 0", border: `1px solid ${C.border}` }}>
                                        <div style={{ textAlign: "center", paddingBottom: 10 }}>
                                             <p style={{ fontSize: 'calc(10px * var(--text-scale, 1))', color: C.textMid, fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Hôm nay</p>
                                             <p style={{ fontSize: 'calc(24px * var(--text-scale, 1))', fontWeight: 800, color: r.c, lineHeight: 1 }}>{r.today}</p>
                                        </div>
                                        <div style={{ height: 1, background: C.border, width: "100%" }} />
                                        <div style={{ textAlign: "center", paddingTop: 10 }}>
                                             <p style={{ fontSize: 'calc(10px * var(--text-scale, 1))', color: C.textMid, fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Tổng log</p>
                                             <p style={{ fontSize: 'calc(24px * var(--text-scale, 1))', fontWeight: 800, color: C.text, lineHeight: 1 }}>{r.total}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

const ManagerDashboard = ({ user }) => {
    const [myEmployees, setMyEmployees] = useState([]);
    const [managerReminders, setManagerReminders] = useState([]);
    const [managerChecklistItems, setManagerChecklistItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            setLoading(true);
            const dashRes = await apiClient.getDashboardManager();
            if (dashRes.success && dashRes.data) {
                setMyEmployees(dashRes.data.my_employees || []);
                setManagerChecklistItems(dashRes.data.manager_checklist_items || []);
                setManagerReminders(dashRes.data.manager_reminders || []);
            } else {
                setMyEmployees([]);
                setManagerChecklistItems([]);
                setManagerReminders([]);
            }
            setLoading(false);
        })();
    }, []);

    const total = myEmployees.length;
    const inProgress = myEmployees.filter(e => e.onboarding_status === "in_progress").length;
    const needAttention = myEmployees.filter(e => e.health_score && e.health_score !== "green").length;
    const completed = myEmployees.filter(e => e.onboarding_status === "completed").length;

    const MetricCard = ({ label, value, sublabel, icon: Icon, iconClass }) => (
        <Card style={{ textAlign: "center", padding: "18px 14px", position: "relative" }}>
            {Icon && <div style={{ position: "absolute", top: 12, right: 12, opacity: 0.4 }}><Icon size={20} className={iconClass || "text-violet-500"} strokeWidth={2} /></div>}
            <div className="kpi-number">{value}</div>
            <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: C.textMid, marginTop: 8 }}>{label}</div>
            {sublabel && <div style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: C.textLight, marginTop: 3 }}>{sublabel}</div>}
        </Card>
    );

    if (loading) return <div style={{ padding: 60, textAlign: "center", color: C.textLight }}>Đang tải dữ liệu dashboard...</div>;

    return (
        <div style={{ animation: "fadeIn .2s ease", margin: "-26px -26px 0", padding: "26px", background: "transparent", minHeight: "calc(100vh - 52px)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -150, right: -100, width: 500, height: 500, background: "radial-gradient(circle, rgba(124,124,247,0.06) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }} />
            <div style={{ position: "absolute", bottom: -150, left: -100, width: 500, height: 500, background: "radial-gradient(circle, rgba(126,232,232,0.06) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }} />
            <div style={{ position: "relative", zIndex: 1 }}>
                <div style={{ padding: "0 0 24px" }}>
                    <h1 style={{ fontSize: 'calc(28px * var(--text-scale, 1))', fontWeight: 800, letterSpacing: "-0.025em", margin: 0, lineHeight: 1.1, color: C.text }}>Bảng điều khiển quản lý</h1>
                    <p style={{ color: C.textMid, fontSize: 'calc(13px * var(--text-scale, 1))', marginTop: 6 }}>Xin chào {user.full_name} · {new Date().toLocaleDateString("vi-VN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(calc(150px * var(--text-scale, 1)), 1fr))", gap: 12, marginBottom: 22 }}>
                    <MetricCard label="NV đang phụ trách" value={total} sublabel="trong team" icon={UsersRound} iconClass="text-violet-500" />
                    <MetricCard label="Đang onboarding" value={inProgress} sublabel="đang xử lý" icon={Clock} iconClass="text-blue-500" />
                    <MetricCard label="Hoàn thành" value={completed} sublabel="tháng này" icon={CheckCircle2} iconClass="text-emerald-500" />
                    <MetricCard label="Cần can thiệp" value={needAttention} sublabel="cần chú ý" icon={AlertCircle} iconClass={needAttention > 0 ? "text-red-500" : "text-emerald-500"} />
                </div>

                <Card style={{ marginBottom: 18 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                        <h2 className="section-title">
                            <div className="icon-wrap">
                                <Users className="text-violet-600" size={18} />
                            </div>
                            <span>Nhân viên đang onboarding</span>
                        </h2>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {myEmployees.map(emp => {
                            const healthBg = { green: C.successBg, yellow: C.warnBg, red: C.dangerBg }[emp.health_score] || C.navyFaint;
                            const healthBorder = { green: C.successBorder, yellow: C.warnBorder, red: C.dangerBorder }[emp.health_score] || C.border;
                            return (
                                <div key={emp.id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "13px 16px", background: healthBg, borderRadius: 10, border: `1px solid ${healthBorder}`, borderLeft: `3px solid ${healthBorder}` }}>
                                    <Avatar name={emp.full_name} size={36} />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                            <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 700 }}>{emp.full_name}</p>
                                            <Badge color={statusColorMap(emp.onboarding_status)} size="xs">{statusLabel(emp.onboarding_status)}</Badge>
                                            <Badge color={statusColorMap(emp.health_score)} size="xs">{statusLabel(emp.health_score)}</Badge>
                                        </div>
                                        <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginTop: 3 }}>{emp.role} · <span style={{ textTransform: "capitalize" }}>{emp.department}</span> · Bắt đầu: {emp.start_date}</p>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 7 }}>
                                            <div style={{ flex: 1, height: 5, background: "rgba(0,0,0,.08)", borderRadius: 3 }}><div style={{ width: `${emp.completion_percentage ?? 0}%`, height: "100%", background: (emp.completion_percentage ?? 0) === 100 ? C.successMid : C.navy, borderRadius: 3 }} /></div>
                                            <span style={{ fontSize: 'calc(11px * var(--text-scale, 1))', fontWeight: 700, color: C.textMid, whiteSpace: "nowrap" }}>{emp.completion_percentage ?? 0}%</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {myEmployees.length === 0 && <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textLight, textAlign: "center", padding: "20px 0" }}>Không có nhân viên nào đang onboarding.</p>}
                    </div>
                </Card>

                <Card style={{ marginBottom: 18 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                        <h2 className="section-title">
                            <div className="icon-wrap emerald">
                                <CheckCircle2 className="text-emerald-600" size={18} />
                            </div>
                            <span>Mục checklist chờ bạn xác nhận</span>
                        </h2>
                    </div>
                    <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginBottom: 14, display: "flex", alignItems: "center" }}>Các mục có nhãn <strong style={{ display: "inline-flex", alignItems: "center", gap: 4, margin: "0 4px" }}><UserCog size={14} /> Manager</strong> cần bạn tick hoàn thành.</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {managerChecklistItems.length === 0 && <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textLight, textAlign: "center", padding: 12 }}>Không có mục nào chờ xác nhận.</p>}
                        {managerChecklistItems.map(item => {
                            const isDone = item.status === "hoan_thanh";
                            const isOverdue = !isDone && item.deadline_date && new Date(item.deadline_date) < new Date();
                            return (
                                <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", background: isDone ? "#fafffe" : isOverdue ? C.dangerBg : C.navyFaint, borderRadius: 9, border: `1px solid ${isDone ? C.successBorder : isOverdue ? C.dangerBorder : C.border}`, borderLeft: `3px solid ${isDone ? C.successMid : isOverdue ? C.danger : C.navy}` }}>
                                    <div style={{ width: 20, height: 20, borderRadius: 5, border: `2px solid ${isDone ? C.successMid : isOverdue ? C.danger : C.border}`, background: isDone ? C.successMid : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 'calc(11px * var(--text-scale, 1))', color: C.white, flexShrink: 0 }}>{isDone ? "✓" : ""}</div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, textDecoration: isDone ? "line-through" : "none", color: isDone ? C.textLight : C.text }}>{item.title}</p>
                                        {item.deadline_date && <p style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: isOverdue ? C.danger : C.textLight, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}><CalendarClock size={12} strokeWidth={2} /> Hạn: {item.deadline_date}{isOverdue ? " — Quá hạn!" : ""}</p>}
                                    </div>
                                    <Badge size="xs" color={isDone ? "green" : isOverdue ? "red" : "navy"}>{isDone ? "Xong" : isOverdue ? "Quá hạn" : "Chờ"}</Badge>
                                </div>
                            );
                        })}
                    </div>
                </Card>

                <Card>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                        <h2 className="section-title">
                            <div className="icon-wrap orange">
                                <Bell className="text-orange-500" size={18} />
                            </div>
                            <span>Nhắc nhở gần đây</span>
                        </h2>
                    </div>
                    {managerReminders.length === 0 ? <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textLight }}>Không có nhắc nhở mới.</p> : <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>{managerReminders.map(r => <div key={r.id} style={{ display: "flex", gap: 12, padding: "11px 14px", background: C.warnBg, borderRadius: 9, borderLeft: `3px solid ${C.warn}` }}><div style={{ flex: 1 }}><p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 700 }}>{r.employee_name} <span style={{ fontWeight: 400, color: C.textMid }}>— {r.item}</span></p><p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginTop: 2 }}>{r.message}</p><p style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: C.textLight, marginTop: 2 }}>{new Date(r.sent_at).toLocaleString("vi-VN")}</p></div><Badge size="xs" color="yellow">Tier 2</Badge></div>)}</div>}
                </Card>
            </div>
        </div>
    );
};