import { useEffect, useState, useMemo } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Avatar, Badge, Btn, Card, InfoBox, CustomSelect } from "../components/common";
import { roleIs } from "../utils/role";
import { CheckCircle2, Circle, Clock, AlertCircle, PlayCircle, MoreHorizontal, Filter, SlidersHorizontal, Search } from "lucide-react";

const SEED_ITEMS = [
    { id: "s1", title: "Cung cấp CMND/CCCD và bằng cấp", status: "hoan_thanh", category: "admin", is_compliance: true, owner: "new_hire", deadline_date: "2026-05-01", week: 0 },
    { id: "s2", title: "Ký hợp đồng thử việc", status: "hoan_thanh", category: "admin", is_compliance: true, owner: "new_hire", deadline_date: "2026-05-02", week: 0 },
    { id: "s3", title: "Thiết lập tài khoản email & Slack", status: "hoan_thanh", category: "tools", is_compliance: false, owner: "it", deadline_date: "2026-05-02", week: 0 },

    { id: "s4", title: "Tham gia buổi định hướng văn hóa (Orientation)", status: "hoan_thanh", category: "training", is_compliance: false, owner: "hr", deadline_date: "2026-05-03", week: 1 },
    { id: "s5", title: "Gặp gỡ Buddy và quản lý trực tiếp", status: "hoan_thanh", category: "social", is_compliance: false, owner: "new_hire", deadline_date: "2026-05-04", week: 1 },
    { id: "s6", title: "Cài đặt môi trường phát triển (IDE, VPN)", status: "dang_lam", category: "tools", is_compliance: false, owner: "new_hire", deadline_date: "2026-05-04", week: 1 },
    { id: "s7", title: "Đọc tài liệu Architecture & System Design", status: "dang_lam", category: "role_specific", is_compliance: false, owner: "new_hire", deadline_date: "2026-05-05", week: 1 },
    { id: "s8", title: "Tham gia khóa học bảo mật thông tin", status: "chua_bat_dau", category: "compliance", is_compliance: true, owner: "new_hire", deadline_date: "2026-05-06", week: 1 },

    { id: "s9", title: "Hoàn thành code review bài tập đầu tiên", status: "chua_bat_dau", category: "role_specific", is_compliance: false, owner: "new_hire", deadline_date: "2026-05-10", week: 2 },
    { id: "s10", title: "1-on-1 với Manager để chốt mục tiêu thử việc", status: "chua_bat_dau", category: "social", is_compliance: false, owner: "manager", deadline_date: "2026-05-12", week: 2 },
    { id: "s11", title: "Tham gia session chia sẻ kỹ thuật của team", status: "chua_bat_dau", category: "training", is_compliance: false, owner: "new_hire", deadline_date: "2026-05-14", week: 2 },

    { id: "s12", title: "Trình bày về module được phân công", status: "chua_bat_dau", category: "role_specific", is_compliance: false, owner: "new_hire", deadline_date: "2026-05-20", week: 3 },
];

export const ChecklistPage = ({ user, toast }) => {
    const isHR = roleIs(user, "hr_admin");
    const isManager = roleIs(user, "quan_ly");
    const isNewHire = roleIs(user, "nhan_vien_moi");

    const [visibleEmps, setVisibleEmps] = useState([]);
    const [selectedEmp, setSelectedEmp] = useState(null);
    const [planStatus, setPlanStatus] = useState(null);
    const [items, setItems] = useState([]);
    const [generating, setGenerating] = useState(false);
    const [approving, setApproving] = useState(false);
    const [approveResult, setApproveResult] = useState(null);
    const [loadingEmps, setLoadingEmps] = useState(true);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        (async () => {
            setLoadingEmps(true);
            const empRes = await apiClient.listEmployees();
            if (empRes.success) {
                const allEmps = empRes.data || [];
                const filtered = isHR ? allEmps : isManager ? allEmps.filter(e => e.vai_tro === "nhan_vien_moi") : allEmps.filter(e => e.email === user?.email);
                setVisibleEmps(filtered);
                if (filtered.length > 0) setSelectedEmp(filtered[0]);
            }
            setLoadingEmps(false);
        })();
    }, [isHR, isManager, user?.email]);

    useEffect(() => {
        if (!selectedEmp) return;
        (async () => {
            const clRes = await apiClient.getEmployeeChecklist(selectedEmp.id);
            if (clRes.success && clRes.data?.items?.length > 0) {
                setItems(clRes.data.items);
                setPlanStatus(clRes.data.plan_status || "da_duyet");
            } else {
                setItems(SEED_ITEMS);
                setPlanStatus("da_duyet");
            }
        })();
    }, [selectedEmp?.id]);

    const completeItem = async (itemId) => {
        const newItems = items.map(c => c.id === itemId ? { ...c, status: c.status === "hoan_thanh" ? "chua_bat_dau" : "hoan_thanh" } : c);
        setItems(newItems);
        if (!itemId.startsWith("s")) {
            await apiClient.completeItem(itemId, user.id);
        }
        const newDone = newItems.filter(i => i.status === "hoan_thanh").length;
        const newPct = Math.round(newDone / newItems.length * 100);
        toast(newItems.find(c => c.id === itemId).status === "hoan_thanh" ? `Đã hoàn thành! Tiến độ: ${newPct}%` : "Đã bỏ đánh dấu hoàn thành.", "success");
    };

    const done = items.filter(i => i.status === "hoan_thanh").length;
    const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;

    // Subtitle logic
    const nextItem = items.find(i => i.status !== "hoan_thanh");

    // Filter logic
    const filteredItems = useMemo(() => {
        if (filter === "all") return items;
        if (filter === "done") return items.filter(i => i.status === "hoan_thanh");
        if (filter === "todo") return items.filter(i => i.status !== "hoan_thanh");
        if (filter === "week1") return items.filter(i => i.week === 1);
        if (filter === "week2") return items.filter(i => i.week === 2);
        return items;
    }, [items, filter]);

    const grouped = filteredItems.reduce((a, item) => {
        const k = item.week === 0 ? "HỒ SƠ" : `TUẦN ${item.week}`;
        a[k].push(item);
        return a;
    }, {});

    const catIcons = { tools: "🔧", compliance: "⚖️", admin: "📋", social: "👋", role_specific: "🎯", training: "📚" };

    if (loadingEmps || !selectedEmp) return <div style={{ padding: 60, textAlign: "center", color: C.textLight }}>Đang tải checklist...</div>;

    return (
        <div className="main-content" style={{ animation: "fadeIn .2s ease", flex: 1, padding: "12px 32px 24px 32px" }}>

            {/* HEADER ZONE */}
            <div style={{ paddingBottom: 16 }}>
                <h2 style={{ fontSize: 'calc(28px * var(--text-scale, 1))', fontWeight: 800, color: C.text, letterSpacing: "-0.03em" }}>Checklist Của Tôi</h2>
                {isNewHire ? (
                    <p style={{ color: C.textMid, fontSize: 'calc(14px * var(--text-scale, 1))', marginTop: 6 }}>
                        Mục tiếp theo: <strong style={{ color: "#7C7CF7" }}>{nextItem?.title || "Không có"}</strong>
                    </p>
                ) : (
                    <p style={{ color: C.textMid, fontSize: 'calc(14px * var(--text-scale, 1))', marginTop: 6 }}>
                        Đang xem checklist của: <strong>{selectedEmp.full_name}</strong>
                    </p>
                )}
            </div>

            {/* TOOLBAR ZONE */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <div style={{ position: "relative" }}>
                        <Search size={16} color={C.textLight} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                        <input
                            type="text"
                            placeholder="Tìm kiếm..."
                            style={{ padding: "8px 12px 8px 36px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 'calc(13px * var(--text-scale, 1))', width: 220, outline: "none" }}
                        />
                    </div>
                    <button style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${C.border}`, background: C.bgCard, display: "flex", alignItems: "center", gap: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: C.textMid, cursor: "pointer" }}>
                        <SlidersHorizontal size={14} /> Sort
                    </button>
                    <button style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${C.border}`, background: C.bgCard, display: "flex", alignItems: "center", gap: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: C.textMid, cursor: "pointer" }}>
                        <Filter size={14} /> Filter
                    </button>
                </div>
                <button style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${C.border}`, background: C.bgCard, display: "flex", alignItems: "center", gap: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: C.textMid, cursor: "pointer" }}>
                    <MoreHorizontal size={14} /> More
                </button>
            </div>

            {/* PROGRESS ZONE */}
            <Card style={{ marginBottom: 24, padding: "20px 24px", display: "flex", alignItems: "center", gap: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.02)" }}>
                <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 700, color: C.textMid, textTransform: "uppercase", letterSpacing: 0.5 }}>TIẾN ĐỘ TỔNG THỂ</span>
                        <span style={{ fontSize: 'calc(18px * var(--text-scale, 1))', fontWeight: 800, color: pct > 0 ? "transparent" : C.textMid, background: pct > 0 ? "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)" : "none", WebkitBackgroundClip: pct > 0 ? "text" : "none", lineHeight: 1 }}>
                            {pct}%
                        </span>
                    </div>
                    <div style={{ height: 10, background: C.borderLight, borderRadius: 10, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: "linear-gradient(90deg, #7C7CF7, #06B6D4)", borderRadius: 10, transition: "width .5s ease" }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                        <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, fontWeight: 500 }}>{done}/{items.length} mục hoàn thành</span>
                        <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, fontWeight: 500 }}>Còn {items.length - done} mục</span>
                    </div>
                </div>
            </Card>

            {/* FILTER ZONE */}
            <div style={{ display: "flex", gap: 10, marginBottom: 32, overflowX: "auto", paddingBottom: 4 }}>
                {[
                    { id: "all", label: "Tất cả", count: items.length },
                    { id: "todo", label: "Cần làm", count: items.length - done },
                    { id: "week1", label: "Tuần 1", count: items.filter(i => i.week === 1).length },
                    { id: "week2", label: "Tuần 2", count: items.filter(i => i.week === 2).length },
                    { id: "done", label: "Đã xong", count: done },
                ].map(f => (
                    <button
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                        style={{
                            padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer",
                            display: "flex", alignItems: "center", gap: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600,
                            background: filter === f.id ? "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)" : C.borderLight,
                            color: filter === f.id ? C.bgCard : C.textMid,
                            transition: "all .15s"
                        }}
                    >
                        {f.label}
                        <span style={{ background: filter === f.id ? "rgba(255,255,255,0.2)" : C.bgCard, padding: "2px 8px", borderRadius: 12, fontSize: 'calc(11px * var(--text-scale, 1))', color: filter === f.id ? C.bgCard : C.textMid }}>{f.count}</span>
                    </button>
                ))}
            </div>

            {/* ITEMS ZONE */}
            {Object.entries(grouped).map(([groupName, groupItems]) => {
                const groupDone = groupItems.filter(i => i.status === "hoan_thanh").length;
                return (
                    <div key={groupName} style={{ marginBottom: 32 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                            <h4 style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.text, fontWeight: 800, letterSpacing: 0.5 }}>
                                {groupName}
                                <span style={{ color: C.textMid, fontWeight: 600, marginLeft: 6 }}>({groupDone}/{groupItems.length})</span>
                            </h4>
                            <div style={{ flex: 1, height: 2, background: C.border }} />
                            {groupDone === groupItems.length && <CheckCircle2 size={18} className="text-green-500" />}
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {groupItems.map(item => {
                                const isDone = item.status === "hoan_thanh";
                                const isDoing = item.status === "dang_lam";
                                const isOverdue = !isDone && item.deadline_date && new Date(item.deadline_date) < new Date();
                                const canComplete = planStatus === "da_duyet" && ((isHR && item.owner === "hr") || (isManager && item.owner === "manager") || (isNewHire && item.owner === "new_hire"));

                                return (
                                    <div
                                        key={item.id}
                                        style={{
                                            display: "flex", alignItems: "center", gap: 16, padding: "14px 20px",
                                            background: isDone ? C.bg : C.bgCard,
                                            border: "1px solid",
                                            borderColor: isDone ? C.border : isOverdue ? "#fecaca" : C.border,
                                            borderRadius: 12, transition: "all .15s",
                                            boxShadow: isDone ? "none" : "0 1px 3px rgba(0,0,0,0.02)"
                                        }}
                                        onMouseEnter={e => { if (!isDone) { e.currentTarget.style.borderColor = "#7C7CF7"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(124,124,247,0.08)"; } }}
                                        onMouseLeave={e => { if (!isDone) { e.currentTarget.style.borderColor = isOverdue ? "#fecaca" : C.border; e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.02)"; } }}
                                    >
                                        <div
                                            onClick={() => canComplete && completeItem(item.id)}
                                            style={{ cursor: canComplete ? "pointer" : "default" }}
                                        >
                                            {isDone ? (
                                                <CheckCircle2 size={24} className="text-green-500" />
                                            ) : isDoing ? (
                                                <PlayCircle size={24} className="text-violet-500" />
                                            ) : (
                                                <Circle size={24} className="text-slate-300" />
                                            )}
                                        </div>

                                        <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "flex-start", gap: 12 }}>
                                            <span style={{ fontSize: 'calc(16px * var(--text-scale, 1))', flexShrink: 0, opacity: isDone ? 0.5 : 1, marginTop: 2 }}>{catIcons[item.category] || "📌"}</span>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                    <p style={{
                                                        fontWeight: 600, fontSize: 'calc(14px * var(--text-scale, 1))',
                                                        color: isDone ? C.textLight : C.text,
                                                        textDecoration: isDone ? "line-through" : "none",
                                                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                                                    }}>
                                                        {item.title}
                                                    </p>
                                                    {item.is_compliance && <span style={{ fontSize: 'calc(10px * var(--text-scale, 1))', fontWeight: 700, padding: "2px 8px", borderRadius: 12, background: "#fefce8", color: "#ca8a04", flexShrink: 0 }}>Bắt buộc</span>}
                                                </div>
                                                <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 6 }}>
                                                    <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, fontWeight: 500 }}>{item.category.replace("_", " ").toUpperCase()}</span>
                                                    <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.border }}>•</span>
                                                    <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, fontWeight: 500 }}>Phụ trách: {item.owner === "manager" ? "Quản lý" : item.owner === "hr" ? "HR" : item.owner === "it" ? "IT" : "Bạn"}</span>
                                                    {isDone && (
                                                        <>
                                                            <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.border }}>•</span>
                                                            <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: "#10b981", fontWeight: 600 }}>Hoàn thành {item.week === 0 ? "hôm qua" : "gần đây"}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                            {!isDone && (
                                                <div style={{ display: "flex", alignItems: "center", gap: 6, color: isOverdue ? "#ef4444" : C.textMid, background: isOverdue ? "#fef2f2" : C.borderLight, padding: "4px 10px", borderRadius: 20 }}>
                                                    {isOverdue ? <AlertCircle size={14} /> : <Clock size={14} />}
                                                    <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 600 }}>{item.deadline_date.slice(5).replace("-", "/")}</span>
                                                </div>
                                            )}
                                            <button style={{ background: "none", border: "none", cursor: "pointer", color: C.textLight, display: "flex", padding: 4 }}>
                                                <MoreHorizontal size={20} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}

            {pct === 100 && (
                <Card style={{ textAlign: "center", padding: "32px 24px", background: "linear-gradient(135deg, #F5F3FF 0%, #ECFEFF 100%)", border: "1px solid #ddd6fe", boxShadow: "0 4px 20px rgba(124, 124, 247, 0.1)" }}>
                    <p style={{ fontSize: 'calc(40px * var(--text-scale, 1))', marginBottom: 12 }}>🎉</p>
                    <p style={{ fontSize: 'calc(18px * var(--text-scale, 1))', fontWeight: 800, color: "#6d28d9" }}>Tuyệt vời! Bạn đã hoàn thành toàn bộ Checklist.</p>
                    <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.textMid, marginTop: 8 }}>Hành trình Onboarding của bạn đang diễn ra cực kỳ suôn sẻ.</p>
                </Card>
            )}
        </div>
    );
};