import { useEffect, useState } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Avatar, Badge, Btn, Card } from "../components/common";
import { roleIs, statusColorMap, statusLabel } from "../utils/role";
import { Users, Lightbulb, Activity, Bell, AlertTriangle, Send, BellRing, MessageCircle, ArrowUpRight, UsersRound, Clock, CalendarClock, CheckCircle2, AlertCircle, ClipboardList, UserCog, Plus } from "lucide-react";

export const DashboardPage = ({ user, toast }) => {
    const isManager = roleIs(user, "quan_ly");
    if (isManager) return <ManagerDashboard user={user} toast={toast} />;
    return <HRDashboard user={user} toast={toast} />;
};

const HRDashboard = ({ user, toast }) => {
    const [stats, setStats] = useState(null);
    const [reminderStats, setReminderStats] = useState(null);
    const [atRiskEmployees, setAtRiskEmployees] = useState([]);
    const [contentGaps, setContentGaps] = useState([]);
    const [bottlenecks, setBottlenecks] = useState([]);
    const [copilotSummary, setCopilotSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [runningReminder, setRunningReminder] = useState(false);

    useEffect(() => {
        (async () => {
            setLoading(true);
            const [overviewRes, remStatsRes, empRes, gapsRes, botsRes] = await Promise.all([
                apiClient.req("GET", "/api/analytics/overview"),
                apiClient.getReminderStats(),
                apiClient.listEmployees(),
                apiClient.getContentGaps(),
                apiClient.getBottlenecks()
            ]);
            
            if (overviewRes.success) setStats(overviewRes.data);
            if (remStatsRes.success) setReminderStats(remStatsRes.data);
            
            if (empRes.success) {
                const employees = empRes.data || [];
                const atRisk = employees
                    .filter(e => e.health_score && e.health_score !== "green")
                    .sort((a, b) => {
                        if (a.health_score === "red" && b.health_score !== "red") return -1;
                        if (a.health_score !== "red" && b.health_score === "red") return 1;
                        return 0;
                    });
                setAtRiskEmployees(atRisk);
                
                // Fetch Copilot summary for the first at-risk employee (which is now guaranteed to be the most critical one)
                if (atRisk.length > 0) {
                    const copilotRes = await apiClient.req("POST", "/api/analytics/copilot", { employee_id: atRisk[0].id });
                    if (copilotRes.success) setCopilotSummary(copilotRes.data);
                } else if (employees.length > 0) {
                    // Fallback to first employee if no one is at risk
                    const copilotRes = await apiClient.req("POST", "/api/analytics/copilot", { employee_id: employees[0].id });
                    if (copilotRes.success) setCopilotSummary(copilotRes.data);
                }
            }
            
            if (gapsRes.success) {
                setContentGaps(gapsRes.data.clusters || []);
            }
            if (botsRes.success) {
                setBottlenecks(botsRes.data || []);
            }
            
            setLoading(false);
        })();
    }, []);

    const handleRunReminders = async () => {
        setRunningReminder(true);
        const res = await apiClient.runReminders();
        setRunningReminder(false);
        if (res.success) toast(`✅ Đã chạy reminders: ${res.data.reminders_sent} tin nhắn gửi đi`, "success");
        else toast(res.error || "Lỗi khi chạy reminders", "error");
    };

    const MetricCard = ({ label, value, sublabel, children, icon: Icon, iconClass }) => (
        <Card style={{ textAlign: "center", padding: "18px 14px", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative" }}>
            {Icon && <div style={{ position: "absolute", top: 12, right: 12, opacity: 0.4 }}><Icon size={20} className={iconClass || "text-violet-500"} strokeWidth={2} /></div>}
            <div className="kpi-number">{value}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.textMid, marginTop: 8 }}>{label}</div>
            {sublabel && <div style={{ fontSize: 11, color: C.textLight, marginTop: 3 }}>{sublabel}</div>}
            {children}
        </Card>
    );

    if (loading) return <div style={{ padding: 60, textAlign: "center", color: C.textLight }}>Đang tải dữ liệu dashboard...</div>;

    const s = stats || {};
    const rs = reminderStats || {};
    const healthDist = s.health_distribution || { green: 0, yellow: 0, red: 0 };
    const totalHealth = healthDist.green + healthDist.yellow + healthDist.red;

    return (
        <div style={{ animation: "fadeIn .2s ease", margin: "-26px -26px 0", padding: "26px", background: "linear-gradient(135deg, #FAFBFF 0%, #F0F4FF 100%)", minHeight: "calc(100vh - 52px)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -150, right: -100, width: 500, height: 500, background: "radial-gradient(circle, rgba(124,124,247,0.06) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }} />
            <div style={{ position: "absolute", bottom: -150, left: -100, width: 500, height: 500, background: "radial-gradient(circle, rgba(126,232,232,0.06) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }} />
            <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ padding: "0 0 24px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.025em", margin: 0, lineHeight: 1.1, background: "linear-gradient(135deg, #1a1a2e 0%, #4a4a6a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Dashboard HR</h1>
                    <p style={{ color: C.textMid, fontSize: 13, marginTop: 6 }}>Xin chào {user?.vai_tro === "hr_admin" ? "chị Lan" : user?.full_name} · {new Date().toLocaleDateString("vi-VN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                </div>
                <button 
                    onClick={() => toast("Tính năng Tạo NV mới đang phát triển", "info")}
                    style={{ background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)", border: "none", color: "white", boxShadow: "0 4px 14px rgba(124, 124, 247, 0.4)", borderRadius: 8, padding: "10px 16px", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", gap: 8, cursor: "pointer", transition: "transform .2s" }}
                    onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                    onMouseLeave={e => e.currentTarget.style.transform = "none"}
                >
                    <Plus size={16} strokeWidth={3} /> Tạo NV mới
                </button>
            </div>

            {/* ROW 1: KPI Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 22 }}>
                <MetricCard label="Tổng onboarding" value={s.total_onboarding ?? 0} icon={UsersRound} iconClass="text-violet-500">
                    {totalHealth > 0 && (
                        <div style={{ display: "flex", height: 6, width: "100%", marginTop: 10, borderRadius: 4, overflow: "hidden", background: C.navyFaint }}>
                            <div style={{ width: `${(healthDist.green / totalHealth) * 100}%`, background: C.successMid }} title={`Bình thường: ${healthDist.green}`} />
                            <div style={{ width: `${(healthDist.yellow / totalHealth) * 100}%`, background: C.warn }} title={`Cần lưu ý: ${healthDist.yellow}`} />
                            <div style={{ width: `${(healthDist.red / totalHealth) * 100}%`, background: C.danger }} title={`Rủi ro: ${healthDist.red}`} />
                        </div>
                    )}
                </MetricCard>
                <MetricCard label="Đang thực hiện" value={(s.status_distribution?.in_progress ?? 0)} sublabel="in progress" icon={Clock} iconClass="text-blue-500" />
                <MetricCard label="Chuẩn bị Onboard" value={(s.status_distribution?.pre_boarding ?? 0)} sublabel="pre-boarding" icon={CalendarClock} iconClass="text-orange-500" />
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
            {copilotSummary && (
                <Card style={{ marginBottom: 22, background: "linear-gradient(135deg, #7C7CF7 0%, #7EE8E8 100%)", color: "white", padding: 24, border: "none", position: "relative", overflow: "hidden", boxShadow: "0 12px 30px -10px rgba(124,124,247,0.4)" }}>
                    <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)", backgroundSize: "16px 16px", opacity: 0.5, pointerEvents: "none" }} />
                    <div style={{ position: "absolute", top: -20, right: -20, fontSize: 120, opacity: 0.15, pointerEvents: "none", transform: "rotate(10deg)" }}>🤖</div>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 20, position: "relative", zIndex: 1 }}>
                        <div style={{ width: 52, height: 52, borderRadius: 16, background: "rgba(255,255,255,0.2)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0, boxShadow: "0 8px 24px rgba(0,0,0,0.1)", position: "relative" }}>
                            ✨
                            <span style={{ position: "absolute", top: -4, right: -4, fontSize: 14, animation: "pulse 1.5s infinite" }}>✨</span>
                            <span style={{ position: "absolute", bottom: -2, left: -4, fontSize: 10, animation: "pulse 2s infinite" }}>⭐</span>
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                                <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>HR Copilot</h3>
                                <Badge size="xs" color={copilotSummary.priority === "high" ? "red" : copilotSummary.priority === "medium" ? "yellow" : "green"} style={{ border: "none", textTransform: "uppercase", fontWeight: 800 }}>{copilotSummary.priority} PRIORITY</Badge>
                            </div>
                            
                            {copilotSummary.risk_factors && copilotSummary.risk_factors.length > 0 ? (
                                <>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                                        <AlertTriangle size={18} className="text-amber-300" strokeWidth={2.5} />
                                        <p style={{ fontSize: 15, fontWeight: 700, color: "rgba(255,255,255,0.95)", margin: 0 }}>
                                            NV {copilotSummary.employee_name} cần can thiệp gấp:
                                        </p>
                                    </div>
                                    <ul style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 16, color: "rgba(255,255,255,0.85)", margin: "0 0 16px 0", paddingLeft: 20 }}>
                                        {copilotSummary.risk_factors.map((rf, idx) => (
                                            <li key={idx} style={{ marginBottom: 4 }}>{rf}</li>
                                        ))}
                                    </ul>
                                </>
                            ) : (
                                <p style={{ fontSize: 15, lineHeight: 1.5, marginBottom: 16, color: "rgba(255,255,255,0.9)" }}>
                                    {copilotSummary.summary}
                                </p>
                            )}
                            <div style={{ display: "flex", gap: 10 }}>
                                {copilotSummary.suggested_actions?.map((action, i) => (
                                    <button key={i} style={{ padding: "8px 16px", borderRadius: 8, background: i === 0 ? "white" : "rgba(255,255,255,0.1)", color: i === 0 ? C.navy : "white", border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all .2s ease", display: "flex", alignItems: "center", gap: 6 }} onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)" }} onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none" }}>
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
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 22 }}>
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
                                <p style={{ fontSize: 14, color: C.navy, fontWeight: 600, marginBottom: 8 }}>Mọi việc đều đang tiến triển tốt!</p>
                                <Btn size="sm" variant="secondary" onClick={() => toast("Tính năng xem checklist mẫu đang phát triển!")}>
                                    <ClipboardList size={14} /> Xem checklist mẫu
                                </Btn>
                            </div>
                        )}
                        {atRiskEmployees.map(emp => (
                            <div key={emp.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: emp.health_score === "red" ? C.dangerBg : C.warnBg, borderRadius: 10, border: `1px solid ${emp.health_score === "red" ? C.dangerBorder : C.warnBorder}`, transition: "all .2s", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.transform = "translateX(2px)"} onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                                <Avatar name={emp.full_name} size={36} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{ fontSize: 14, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{emp.full_name}</p>
                                    <p style={{ fontSize: 12, color: C.textMid, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{emp.department} · {emp.completion_percentage ?? 0}% hoàn thành</p>
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                                    <Badge color={statusColorMap(emp.health_score)}>{statusLabel(emp.health_score)}</Badge>
                                    <div style={{ display: "flex", gap: 4 }}>
                                        <button style={{ background: "white", border: `1px solid ${C.border}`, padding: "4px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, cursor: "pointer", color: C.navy, display: "flex", alignItems: "center", gap: 4 }}>
                                            <BellRing size={12} strokeWidth={2} /> Nhắc nhở
                                        </button>
                                        <button style={{ background: "white", border: `1px solid ${C.border}`, padding: "4px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, cursor: "pointer", color: C.navy, display: "flex", alignItems: "center", gap: 4 }}>
                                            <ArrowUpRight size={12} strokeWidth={2} /> Giao việc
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
                    <p style={{ fontSize: 12, color: C.textLight, marginBottom: 12 }}>Các câu hỏi AI không trả lời được tuần này</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {contentGaps.length === 0 && <p style={{ fontSize: 13, color: C.textLight, textAlign: "center", padding: 16 }}>Chưa có content gap nào được ghi nhận.</p>}
                        {contentGaps.slice(0, 3).map((gap, i) => (
                            <div key={i} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, background: C.bg }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                                    <p style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>{gap.topic}</p>
                                    <Badge size="xs" color="gray">{gap.question_count} câu hỏi</Badge>
                                </div>
                                <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                                    {gap.sample_questions?.slice(0, 2).map((q, j) => (
                                        <div key={j} style={{ fontSize: 11, background: C.navyFaint, padding: "6px 10px", borderRadius: 16, whiteSpace: "nowrap", color: C.textMid }}>"{q}"</div>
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
                    <p style={{ fontSize: 13, color: C.textLight, padding: 12 }}>Quy trình đang mượt mà, không có điểm nghẽn.</p>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 12 }}>
                        {bottlenecks.slice(0, 3).map((b, i) => (
                            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: 10 }}>
                                <div style={{ width: 40, height: 40, borderRadius: 8, background: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    <AlertTriangle size={20} className="text-amber-500" strokeWidth={2} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontSize: 13, fontWeight: 700, color: C.danger }}>{b.task_name}</p>
                                    <p style={{ fontSize: 11, color: C.textMid, marginTop: 2 }}>{b.affected_employees} NV đang kẹt · Trễ TB: {b.avg_overdue_days} ngày</p>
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
                        {[{ label: "Tier 1 (<48h)", today: rs.today_tier1 ?? 0, total: rs.total_tier1 ?? 0, c: C.info }, { label: "Tier 2 (Manager)", today: rs.today_tier2 ?? 0, total: rs.total_tier2 ?? 0, c: C.warn }, { label: "Tier 3 (HR Alert)", today: rs.today_tier3 ?? 0, total: rs.total_tier3 ?? 0, c: C.danger }].map(r => (
                            <div key={r.label} style={{ background: C.navyFaint, borderRadius: 8, padding: "10px", textAlign: "center" }}>
                                <p className="kpi-number-sm" style={{ marginBottom: 4 }}>{r.today}</p>
                                <p style={{ fontSize: 11, color: C.textMid, fontWeight: 600 }}>{r.label}</p>
                                <p style={{ fontSize: 10, color: C.textLight }}>Tổng log: {r.total}</p>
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
            const [empRes, remRes] = await Promise.all([
                apiClient.listEmployees(),
                apiClient.req("GET", "/api/reminders/logs?escalation_tier=2"),
            ]);
            if (empRes.success) {
                const onboardingEmps = (empRes.data || []).filter(e => e.vai_tro === "nhan_vien_moi" || e.onboarding_status === "in_progress" || e.onboarding_status === "pre_boarding");
                setMyEmployees(onboardingEmps);
                const allItems = [];
                for (const emp of onboardingEmps.slice(0, 5)) {
                    const clRes = await apiClient.getEmployeeChecklist(emp.id);
                    if (clRes.success && clRes.data?.items) allItems.push(...clRes.data.items.filter(i => i.owner === "manager"));
                }
                setManagerChecklistItems(allItems);
            }
            if (remRes.success) setManagerReminders(remRes.data?.slice?.(0, 10) || []);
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
            <div style={{ fontSize: 13, fontWeight: 600, color: C.textMid, marginTop: 8 }}>{label}</div>
            {sublabel && <div style={{ fontSize: 11, color: C.textLight, marginTop: 3 }}>{sublabel}</div>}
        </Card>
    );

    if (loading) return <div style={{ padding: 60, textAlign: "center", color: C.textLight }}>Đang tải dữ liệu dashboard...</div>;

    return (
        <div style={{ animation: "fadeIn .2s ease", margin: "-26px -26px 0", padding: "26px", background: "linear-gradient(135deg, #FAFBFF 0%, #F0F4FF 100%)", minHeight: "calc(100vh - 52px)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -150, right: -100, width: 500, height: 500, background: "radial-gradient(circle, rgba(124,124,247,0.06) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }} />
            <div style={{ position: "absolute", bottom: -150, left: -100, width: 500, height: 500, background: "radial-gradient(circle, rgba(126,232,232,0.06) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }} />
            <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ padding: "0 0 24px" }}>
                <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.025em", margin: 0, lineHeight: 1.1, background: "linear-gradient(135deg, #1a1a2e 0%, #4a4a6a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Dashboard Quản lý</h1>
                <p style={{ color: C.textMid, fontSize: 13, marginTop: 6 }}>Xin chào {user.full_name} · {new Date().toLocaleDateString("vi-VN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 22 }}>
                <MetricCard label="NV đang phụ trách" value={total} sublabel="trong team" icon={UsersRound} iconClass="text-violet-500" />
                <MetricCard label="Đang onboard" value={inProgress} sublabel="in progress" icon={Clock} iconClass="text-blue-500" />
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
                                        <p style={{ fontSize: 14, fontWeight: 700 }}>{emp.full_name}</p>
                                        <Badge color={statusColorMap(emp.onboarding_status)} size="xs">{statusLabel(emp.onboarding_status)}</Badge>
                                        <Badge color={statusColorMap(emp.health_score)} size="xs">{statusLabel(emp.health_score)}</Badge>
                                    </div>
                                    <p style={{ fontSize: 12, color: C.textMid, marginTop: 3 }}>{emp.role} · {emp.department} · Bắt đầu: {emp.start_date}</p>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 7 }}>
                                        <div style={{ flex: 1, height: 5, background: "rgba(0,0,0,.08)", borderRadius: 3 }}><div style={{ width: `${emp.completion_percentage ?? 0}%`, height: "100%", background: (emp.completion_percentage ?? 0) === 100 ? C.successMid : C.navy, borderRadius: 3 }} /></div>
                                        <span style={{ fontSize: 11, fontWeight: 700, color: C.textMid, whiteSpace: "nowrap" }}>{emp.completion_percentage ?? 0}%</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    {myEmployees.length === 0 && <p style={{ fontSize: 13, color: C.textLight, textAlign: "center", padding: "20px 0" }}>Không có nhân viên nào đang onboarding.</p>}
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
                <p style={{ fontSize: 12, color: C.textMid, marginBottom: 14, display: "flex", alignItems: "center" }}>Các mục có nhãn <strong style={{ display: "inline-flex", alignItems: "center", gap: 4, margin: "0 4px" }}><UserCog size={14} /> Manager</strong> cần bạn tick hoàn thành.</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {managerChecklistItems.length === 0 && <p style={{ fontSize: 13, color: C.textLight, textAlign: "center", padding: 12 }}>Không có mục nào chờ xác nhận.</p>}
                    {managerChecklistItems.map(item => {
                        const isDone = item.status === "hoan_thanh";
                        const isOverdue = !isDone && item.deadline_date && new Date(item.deadline_date) < new Date();
                        return (
                            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", background: isDone ? "#fafffe" : isOverdue ? C.dangerBg : C.navyFaint, borderRadius: 9, border: `1px solid ${isDone ? C.successBorder : isOverdue ? C.dangerBorder : C.border}`, borderLeft: `3px solid ${isDone ? C.successMid : isOverdue ? C.danger : C.navy}` }}>
                                <div style={{ width: 20, height: 20, borderRadius: 5, border: `2px solid ${isDone ? C.successMid : isOverdue ? C.danger : C.border}`, background: isDone ? C.successMid : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: C.white, flexShrink: 0 }}>{isDone ? "✓" : ""}</div>
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontSize: 13, fontWeight: 600, textDecoration: isDone ? "line-through" : "none", color: isDone ? C.textLight : C.text }}>{item.title}</p>
                                    {item.deadline_date && <p style={{ fontSize: 11, color: isOverdue ? C.danger : C.textLight, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}><CalendarClock size={12} strokeWidth={2} /> Hạn: {item.deadline_date}{isOverdue ? " — Quá hạn!" : ""}</p>}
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
                {managerReminders.length === 0 ? <p style={{ fontSize: 13, color: C.textLight }}>Không có nhắc nhở mới.</p> : <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>{managerReminders.map(r => <div key={r.id} style={{ display: "flex", gap: 12, padding: "11px 14px", background: C.warnBg, borderRadius: 9, borderLeft: `3px solid ${C.warn}` }}><div style={{ flex: 1 }}><p style={{ fontSize: 13, fontWeight: 700 }}>{r.employee_name} <span style={{ fontWeight: 400, color: C.textMid }}>— {r.item}</span></p><p style={{ fontSize: 12, color: C.textMid, marginTop: 2 }}>{r.message}</p><p style={{ fontSize: 11, color: C.textLight, marginTop: 2 }}>{new Date(r.sent_at).toLocaleString("vi-VN")}</p></div><Badge size="xs" color="yellow">Tier 2</Badge></div>)}</div>}
            </Card>
            </div>
        </div>
    );
};