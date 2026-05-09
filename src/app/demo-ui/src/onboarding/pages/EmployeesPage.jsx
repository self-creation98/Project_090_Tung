import { useEffect, useState, useRef } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Avatar, Badge, Btn, Card, Field, InfoBox, Modal, Spinner } from "../components/common";
import { roleIs, statusColorMap, statusLabel } from "../utils/role";
import { ChevronDown, Check, Plus, Mail, Pencil, MoreHorizontal, ChevronRight, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

import { ViewSwitcher } from "../components/employees/ViewSwitcher";
import { EmployeeTableView } from "../components/employees/views/EmployeeTableView";
import { EmployeeCardView } from "../components/employees/views/EmployeeCardView";
import { EmployeeKanbanView } from "../components/employees/views/EmployeeKanbanView";
import { formatDate, capitalize } from "../utils/formatters";
import { EmployeeAvatar } from "../components/employees/EmployeeAvatar";
import { HealthPill } from "../components/employees/HealthPill";
import { StatusBadge } from "../components/employees/StatusBadge";
import { ProgressIndicator } from "../components/employees/ProgressIndicator";

const GenericDropdown = ({ value, onChange, options }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    useEffect(() => {
        const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const selected = options.find(o => o.value === value) || options[0];

    return (
        <div ref={ref} style={{ position: "relative", width: "100%", maxWidth: 200 }}>
            {/* Trigger */}
            <div onClick={() => setOpen(!open)}
                style={{
                    height: 40, padding: "8px 12px", border: "1px solid", borderRadius: 8,
                    background: C.bgCard, fontSize: 'calc(14px * var(--text-scale, 1))', display: "flex", alignItems: "center", justifyContent: "space-between",
                    cursor: "pointer", color: value ? C.text : C.textLight,
                    transition: "all .15s",
                    borderColor: open ? C.navy : C.border,
                    boxShadow: open ? "0 0 0 3px rgba(99,102,241,0.1)" : "none"
                }}
                onMouseEnter={e => { if (!open) e.currentTarget.style.borderColor = C.border; }}
                onMouseLeave={e => { if (!open) e.currentTarget.style.borderColor = C.border; }}
            >
                <div style={{ display: "flex", alignItems: "center" }}>
                    {selected.dot && <div style={{ width: 8, height: 8, borderRadius: "50%", background: selected.dot, marginRight: 8, flexShrink: 0 }} />}
                    {selected.label}
                </div>
                <ChevronDown size={16} color={C.textLight} />
            </div>

            {/* Dropdown Menu */}
            {open && (
                <div style={{
                    position: "absolute", top: "100%", left: 0, width: "100%", minWidth: "100%", marginTop: 4,
                    background: C.bgCard, border: "1px solid #E5E7EB", borderRadius: 8,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)", padding: 4, zIndex: 50,
                    maxHeight: 280, overflowY: "auto", animation: "fadeIn .15s ease"
                }}>
                    {options.map(opt => {
                        const isSelected = opt.value === value;
                        return (
                            <div key={opt.value} onClick={() => { onChange(opt.value); setOpen(false); }}
                                style={{
                                    padding: "8px 12px", borderRadius: 6, fontSize: 'calc(14px * var(--text-scale, 1))', cursor: "pointer",
                                    display: "flex", alignItems: "center", justifyContent: "space-between",
                                    color: isSelected ? C.navy : C.text,
                                    background: isSelected ? C.navyFaint : "transparent",
                                    transition: "background .1s"
                                }}
                                onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = C.bg; }}
                                onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
                            >
                                <div style={{ display: "flex", alignItems: "center" }}>
                                    {opt.dot && <div style={{ width: 8, height: 8, borderRadius: "50%", background: opt.dot, marginRight: 8, flexShrink: 0 }} />}
                                    {opt.label}
                                </div>
                                {isSelected && <Check size={16} color={C.navy} />}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const statusOptions = [
    { value: "", label: "Tất cả trạng thái", dot: null },
    { value: "pre_boarding", label: "Hồ sơ", dot: "#F59E0B" },
    { value: "in_progress", label: "Đang onboard", dot: C.navy },
    { value: "completed", label: "Hoàn thành", dot: "#10B981" },
];

const healthOptions = [
    { value: "", label: "Tất cả sức khỏe", dot: null },
    { value: "green", label: "Tốt", dot: "#10B981" },
    { value: "yellow", label: "Chú ý", dot: "#F59E0B" },
    { value: "red", label: "Nguy cơ", dot: "#EF4444" },
];

export const EmployeesPage = ({ user, toast, onNav }) => {
    const isHR = roleIs(user, "hr_admin");
    const isManager = roleIs(user, "quan_ly");
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreate, setShowCreate] = useState(false);
    const [showDetail, setShowDetail] = useState(null);
    const [form, setForm] = useState({ seniority: "junior", department: "Engineering", full_name: "", email: "", personal_email: "", role: "", start_date: "", manager_id: "" });
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [filterHealth, setFilterHealth] = useState("");
    const [sortHealth, setSortHealth] = useState("");
    const [actionLoading, setActionLoading] = useState({});

    const handleOpenFull = (empId) => {
        if (onNav) onNav("employee_detail", `/employees/${empId}`, { id: String(empId), tab: "overview" });
    };

    // View State
    const [currentView, setCurrentView] = useState("table");
    const [isTransitioning, setIsTransitioning] = useState(false);

    useEffect(() => {
        // Init view from URL or localStorage
        const params = new URLSearchParams(window.location.search);
        const viewParam = params.get("view");
        if (viewParam && ["table", "card", "kanban"].includes(viewParam)) {
            setCurrentView(viewParam);
        } else {
            const savedView = localStorage.getItem("employeeView");
            if (savedView && ["table", "card", "kanban"].includes(savedView)) {
                setCurrentView(savedView);
            }
        }

        // Handle popstate for back/forward
        const handlePopState = () => {
            const currentParams = new URLSearchParams(window.location.search);
            const view = currentParams.get("view") || localStorage.getItem("employeeView") || "table";
            setCurrentView(view);
        };
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, []);

    const handleViewChange = (newView) => {
        if (newView === currentView) return;
        setIsTransitioning(true);
        setTimeout(() => {
            setCurrentView(newView);
            localStorage.setItem("employeeView", newView);
            const url = new URL(window.location);
            url.searchParams.set("view", newView);
            window.history.pushState({}, "", url);
            setIsTransitioning(false);
        }, 150);
    };

    useEffect(() => {
        (async () => {
            setLoading(true);
            const res = await apiClient.listEmployees();
            if (res.success) setEmployees(res.data);
            setLoading(false);
        })();
    }, []);

    const create = async () => {
        const res = await apiClient.createEmployee(form);
        if (res.success) {
            toast(`✅ Đã tạo nhân viên ${form.full_name} — mã ${res.data.employee_code}`, "success");
            setEmployees(p => [...p, { ...form, id: res.data.id || `e${Date.now()}`, employee_code: res.data.employee_code, vai_tro: "nhan_vien_moi", onboarding_status: "pre_boarding", health_score: "green", completion_percentage: 0 }]);
        } else {
            toast(res.error || "Tạo nhân viên thất bại — kiểm tra backend", "error");
        }
        setShowCreate(false);
    };

    const doAction = async (empId, action) => {
        setActionLoading(p => ({ ...p, [`${empId}_${action}`]: true }));
        let res;
        if (action === "buddy") res = await apiClient.assignBuddy(empId);
        else if (action === "it") res = await apiClient.escalateIt(empId);
        else if (action === "checkin") res = await apiClient.scheduleCheckin(empId);
        else if (action === "reminder") res = await apiClient.sendReminder(empId);
        setActionLoading(p => ({ ...p, [`${empId}_${action}`]: false }));
        const msgs = { buddy: "📮 Đã gửi yêu cầu assign buddy cho Manager", it: "🚨 Đã escalate IT tasks — stakeholders thông báo qua email", checkin: "📅 Đã đặt lịch check-in và tạo checklist item", reminder: "📲 Đã gửi nhắc nhở trực tiếp cho nhân viên" };
        toast(res?.success ? (res.data.message || msgs[action]) : msgs[action], "info");
    };

    const viewableEmployees = (isHR || !isManager) ? employees : employees.filter(e => e.manager_id === user.id);
    let filtered = viewableEmployees.filter(e =>
        (!search || `${e.full_name} ${e.email}`.toLowerCase().includes(search.toLowerCase())) &&
        (!filterStatus || e.onboarding_status === filterStatus) &&
        (!filterHealth || e.health_score === filterHealth)
    );

    const healthWeight = { red: 3, yellow: 2, green: 1 };
    if (sortHealth) {
        filtered.sort((a, b) => {
            const wa = healthWeight[a.health_score] || 0;
            const wb = healthWeight[b.health_score] || 0;
            return sortHealth === "desc" ? wb - wa : wa - wb;
        });
    }
    const managers = employees.filter(e => e.vai_tro === "quan_ly");

    return (
        <div style={{ animation: "fadeIn .2s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "24px 0 18px", flexWrap: "wrap", gap: 10 }}>
                <div><h2 style={{ fontSize: 'calc(22px * var(--text-scale, 1))', fontWeight: 800 }}>{isHR ? "Quản lý nhân viên" : isManager ? "My Team" : "Nhân viên"}</h2><p style={{ color: C.textMid, fontSize: 'calc(13px * var(--text-scale, 1))', marginTop: 3 }}>{viewableEmployees.length} nhân viên · {isHR ? "Quản lý checklist & trạng thái onboarding" : "Xem tiến độ nhân viên"}</p></div>
                {isHR && (
                    <button
                        onClick={() => setShowCreate(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-[14px] font-semibold tracking-[-0.01em] h-10 px-[18px] rounded-lg shadow-[0_1px_2px_rgba(79,70,229,0.1),0_1px_3px_rgba(79,70,229,0.15)] hover:shadow-[0_4px_8px_rgba(79,70,229,0.2),0_2px_4px_rgba(79,70,229,0.15)] transition-all duration-150 hover:-translate-y-[1px] active:translate-y-0 flex items-center gap-1.5 border-none cursor-pointer"
                    >
                        <Plus size={16} strokeWidth={2} color={C.bgCard} />
                        Thêm nhân viên
                    </button>
                )}
            </div>

            <div style={{ display: "flex", gap: 12, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm tên, email..."
                    style={{ maxWidth: 260, width: "100%", height: 40, fontSize: 'calc(14px * var(--text-scale, 1))', border: "1px solid #E5E7EB", borderRadius: 8, padding: "0 14px", outline: "none", transition: "border-color .15s" }}
                    onFocus={e => e.currentTarget.style.borderColor = C.navy} onBlur={e => e.currentTarget.style.borderColor = C.border} />
                <GenericDropdown value={filterStatus} onChange={setFilterStatus} options={statusOptions} />
                <GenericDropdown value={filterHealth} onChange={setFilterHealth} options={healthOptions} />
                <ViewSwitcher view={currentView} onViewChange={handleViewChange} />
            </div>

            {(filterStatus || filterHealth) && (
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 14 }}>
                    {filterStatus && (
                        <div style={{ background: C.navyFaint, color: "#4338CA", padding: "4px 10px", borderRadius: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                            {statusOptions.find(o => o.value === filterStatus)?.label}
                            <button onClick={() => setFilterStatus("")} style={{ background: "transparent", border: "none", color: "#4338CA", cursor: "pointer", padding: 0, display: "flex" }}>✕</button>
                        </div>
                    )}
                    {filterHealth && (
                        <div style={{ background: C.navyFaint, color: "#4338CA", padding: "4px 10px", borderRadius: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                            {healthOptions.find(o => o.value === filterHealth)?.label}
                            <button onClick={() => setFilterHealth("")} style={{ background: "transparent", border: "none", color: "#4338CA", cursor: "pointer", padding: 0, display: "flex" }}>✕</button>
                        </div>
                    )}
                    <button onClick={() => { setFilterStatus(""); setFilterHealth(""); }} style={{ background: "transparent", border: "none", color: C.textMid, fontSize: 'calc(13px * var(--text-scale, 1))', cursor: "pointer", textDecoration: "underline" }}>Xóa tất cả</button>
                </div>
            )}

            <Card style={{ padding: 0, overflow: "hidden", background: currentView === "kanban" ? "transparent" : C.bgCard, border: currentView === "kanban" ? "none" : undefined, boxShadow: currentView === "kanban" ? "none" : undefined }}>
                {loading ? (
                    <div style={{ padding: 40, textAlign: "center", color: C.textLight }}>Đang tải...</div>
                ) : (
                    <div style={{ opacity: isTransitioning ? 0 : 1, transition: "opacity 150ms ease" }}>
                        {currentView === "table" && (
                            <EmployeeTableView employees={filtered} isHR={isHR} onShowDetail={setShowDetail} onOpenFull={handleOpenFull} doAction={doAction} actionLoading={actionLoading} toast={toast} sortHealth={sortHealth} setSortHealth={setSortHealth} />
                        )}
                        {currentView === "card" && (
                            <EmployeeCardView employees={filtered} isHR={isHR} onShowDetail={setShowDetail} onOpenFull={handleOpenFull} doAction={doAction} actionLoading={actionLoading} toast={toast} />
                        )}
                        {currentView === "kanban" && (
                            <EmployeeKanbanView employees={filtered} onShowDetail={setShowDetail} onOpenFull={handleOpenFull} />
                        )}
                        {filtered.length === 0 && currentView !== "kanban" && (
                            <div style={{ textAlign: "center", padding: 40, background: C.bgCard }}>
                                <p style={{ color: C.textMid, marginBottom: 12 }}>Không có nhân viên phù hợp với bộ lọc</p>
                                {(filterStatus || filterHealth || search) && <Btn variant="ghost" onClick={() => { setFilterStatus(""); setFilterHealth(""); setSearch(""); }}>Xóa bộ lọc</Btn>}
                            </div>
                        )}
                    </div>
                )}
            </Card>

            {isHR && showCreate && <Modal title="Thêm nhân viên mới" onClose={() => setShowCreate(false)}>
                <InfoBox type="info" children={<span>Sau khi tạo, hệ thống sẽ tự tạo <strong>preboarding documents checklist</strong> và sẵn sàng để generate checklist onboarding.</span>} />
                <div style={{ height: 16 }} />
                <Field label="Họ và tên" required><input value={form.full_name || ""} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} /></Field>
                <Field label="Email công ty" required hint="Phải đúng domain @gmail.com"><input type="email" value={form.email || ""} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="ten.nv@gmail.com" /></Field>
                <Field label="Email cá nhân (khẩn cấp)"><input type="email" value={form.personal_email || ""} onChange={e => setForm(p => ({ ...p, personal_email: e.target.value }))} placeholder="email@gmail.com" /></Field>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <Field label="Vị trí" required><input value={form.role || ""} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} /></Field>
                    <Field label="Phòng ban" required><input value={form.department || ""} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} /></Field>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <Field label="Cấp bậc"><select value={form.seniority || "junior"} onChange={e => setForm(p => ({ ...p, seniority: e.target.value }))}><option value="intern">Intern</option><option value="junior">Junior</option><option value="mid">Mid</option><option value="senior">Senior</option><option value="lead">Lead/Manager</option></select></Field>
                    <Field label="Ngày bắt đầu" required><input type="date" value={form.start_date || ""} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))} /></Field>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 6 }}>
                    <Field label="Manager"><select value={form.manager_id || ""} onChange={e => setForm(p => ({ ...p, manager_id: e.target.value }))}><option value="">— Chọn manager —</option>{managers.map(m => <option key={m.id} value={m.id}>{m.full_name} — {m.department}</option>)}</select></Field>
                </div>
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}><Btn variant="ghost" onClick={() => setShowCreate(false)}>Hủy</Btn><Btn onClick={create} disabled={!form.full_name || !form.email || !form.role}>Tạo nhân viên</Btn></div>
            </Modal>}

            {showDetail && (
                <Modal hideDefaultHeader={true} onClose={() => setShowDetail(null)} width={560}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                        <div style={{ display: "flex", gap: 16 }}>
                            <EmployeeAvatar name={showDetail.full_name} health_score={showDetail.health_score} size={56} ringSize={64} padding={3} />
                            <div>
                                <h3 style={{ fontSize: 'calc(20px * var(--text-scale, 1))', fontWeight: 700, color: C.text, margin: "0 0 4px 0" }}>{showDetail.full_name}</h3>
                                <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.textMid, margin: "0 0 4px 0" }}>{capitalize(showDetail.role)} · {capitalize(showDetail.department)}</p>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, marginBottom: 8 }}>
                                    <Mail size={14} />
                                    <span>{showDetail.email}</span>
                                </div>
                                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                    <StatusBadge status={showDetail.onboarding_status} />
                                    <HealthPill health={showDetail.health_score} />
                                </div>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 8, color: C.textMid }}>
                            <button style={{ background: C.bgCard, border: "1px solid #E5E7EB", borderRadius: 6, padding: "6px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Pencil size={16} /></button>
                            <button style={{ background: C.bgCard, border: "1px solid #E5E7EB", borderRadius: 6, padding: "6px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><MoreHorizontal size={16} /></button>
                            <button onClick={() => setShowDetail(null)} style={{ background: C.bgCard, border: "1px solid #E5E7EB", borderRadius: 6, padding: "6px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                        </div>
                    </div>

                    <div onClick={() => alert("Mở tab Tasks")} style={{ border: "1px solid #E5E7EB", borderRadius: 12, padding: 16, background: C.bg, marginBottom: 20, cursor: "pointer" }}>
                        <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 700, color: C.text, marginBottom: 12 }}>Tiến độ onboarding</div>
                        <ProgressIndicator percentage={showDetail.completion_percentage} height={10} />
                        <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, marginTop: 12, marginBottom: 12 }}>Ngày {Math.round((showDetail.completion_percentage || 0) * 30 / 100)}/30 · Bắt đầu sau {Math.max(0, Math.floor((new Date(showDetail.start_date) - new Date()) / (1000 * 60 * 60 * 24)))} ngày</div>
                        <div style={{ display: "flex", gap: 16, fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid }}>
                            <span style={{ display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={16} color="#10B981" /> Hoàn thành: {Math.floor((showDetail.completion_percentage || 0) / 10)} tasks</span>
                            <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Clock size={16} color="#F59E0B" /> Đang chờ: 3 tasks</span>
                            <span style={{ display: "flex", alignItems: "center", gap: 4 }}><AlertTriangle size={16} color="#EF4444" /> Quá hạn: 0 tasks</span>
                        </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", marginBottom: 24 }}>
                        {[
                            ["Ngày bắt đầu", formatDate(showDetail.start_date)],
                            ["Cấp bậc", capitalize(showDetail.seniority)],
                            ["Department", capitalize(showDetail.department)],
                            ["Manager", employees.find(m => m.id === showDetail.manager_id)?.full_name || "Chưa rõ"],
                            ["Buddy", showDetail.buddy_name ? showDetail.buddy_name : <button key="buddy-btn" onClick={() => { doAction(showDetail.id, "buddy"); setShowDetail(null); }} style={{ background: "none", border: "none", color: C.navy, fontWeight: 600, cursor: "pointer", padding: 0 }}>+ Gán</button>],
                            ["Role hệ thống", "Nhân viên mới"]
                        ].map(([k, v], idx) => (
                            <div key={k} style={{ display: "grid", gridTemplateColumns: "140px 1fr", padding: "8px 0", borderBottom: idx < 5 ? "1px solid #F3F4F6" : "none", fontSize: 'calc(13px * var(--text-scale, 1))' }}>
                                <div style={{ color: C.textMid, fontWeight: 500 }}>{k}</div>
                                <div style={{ color: C.text, fontWeight: 500 }}>{v}</div>
                            </div>
                        ))}
                    </div>

                    <div style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 700, color: C.text, marginBottom: 12 }}>Hành động nhanh</div>
                        {isHR ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                {[
                                    { action: "buddy", icon: "🤝", label: "Nhắc assign buddy", desc: "Gửi yêu cầu cho Manager" },
                                    { action: "it", icon: "⚡", label: "Escalate IT tasks", desc: "Đánh dấu urgent + notify IT" },
                                    { action: "checkin", icon: "📅", label: "Đặt lịch check-in", desc: "Tạo reminder + calendar" },
                                    { action: "reminder", icon: "🔔", label: "Gửi nhắc nhở", desc: "Slack DM cho nhân viên" }
                                ].map(item => (
                                    <button key={item.action} onClick={() => { doAction(showDetail.id, item.action); setShowDetail(null); }} style={{ display: "flex", alignItems: "center", gap: 12, background: "transparent", border: "none", borderRadius: 8, padding: "8px 12px", cursor: "pointer", textAlign: "left", transition: "background 150ms ease" }} onMouseEnter={e => e.currentTarget.style.background = C.navyFaint} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                                        <div style={{ fontSize: 'calc(20px * var(--text-scale, 1))' }}>{item.icon}</div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: C.text }}>{item.label}</div>
                                            <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>{item.desc}</div>
                                        </div>
                                        <ChevronRight size={16} color={C.textLight} />
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div style={{ padding: "12px 14px", background: C.bg, borderRadius: 8, fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid }}>🔒 Chỉ HR Admin mới có quyền thực hiện các hành động này.</div>
                        )}
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                        <button onClick={() => { setShowDetail(null); handleOpenFull(showDetail.id); }} style={{ background: "none", border: "none", color: C.navy, fontWeight: 600, fontSize: 'calc(13px * var(--text-scale, 1))', cursor: "pointer" }}>Mở trang chi tiết →</button>
                    </div>
                </Modal>
            )}
        </div>
    );
};