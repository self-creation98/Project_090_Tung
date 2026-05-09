import { useEffect, useState } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Badge, Btn, Avatar } from "./common";
import { ChevronRight, MoreHorizontal, Mail, CheckCircle2, Circle, Clock } from "lucide-react";

export const EmployeeDetailsView = ({ emp, onBack, user, toast, doAction }) => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("activities");

    useEffect(() => {
        (async () => {
            setLoading(true);
            const clRes = await apiClient.getEmployeeChecklist(emp.id);
            if (clRes.success && clRes.data?.items?.length > 0) {
                setItems(clRes.data.items);
            } else {
                setItems([]);
            }
            setLoading(false);
        })();
    }, [emp.id]);

    const completeItem = async (itemId) => {
        const newItems = items.map(c => c.id === itemId ? { ...c, status: c.status === "hoan_thanh" ? "chua_bat_dau" : "hoan_thanh" } : c);
        setItems(newItems);
        if (!itemId.startsWith("s")) {
            await apiClient.completeItem(itemId, user.id);
        }
    };

    const sortedItems = [...items].sort((a, b) => a.week - b.week);

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", animation: "fadeIn .2s ease" }}>
            {/* Header / Breadcrumbs */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 16, borderBottom: `1px solid ${C.border}`, marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid }}>
                    <span style={{ cursor: "pointer", hover: { color: "var(--color-primary)" } }} onClick={onBack}>Candidate List</span>
                    <ChevronRight size={14} />
                    <span style={{ color: C.text, fontWeight: 600 }}>{emp.full_name}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid }}>Status :</span>
                    <Badge color={emp.onboarding_status === "completed" ? "green" : emp.onboarding_status === "in_progress" ? "blue" : "gray"}>
                        {emp.onboarding_status === "completed" ? "Hoàn thành" : emp.onboarding_status === "in_progress" ? "Đang thực hiện" : "Sắp tới"}
                    </Badge>
                    <Btn size="sm">Update Candidate</Btn>
                    <button style={{ background: "transparent", border: "none", cursor: "pointer", color: C.textMid, display: "flex" }}><MoreHorizontal size={18} /></button>
                </div>
            </div>

            {/* 3 Column Layout */}
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flex: 1, overflow: "hidden" }}>

                {/* Left Column: Profile */}
                <div style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 6, padding: "16px", boxShadow: "0 1px 2px rgba(0,0,0,0.02)" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "100px 1fr", gap: "12px 8px", fontSize: 'calc(12px * var(--text-scale, 1))' }}>
                            <div style={{ color: C.textMid }}>* First Name</div>
                            <div style={{ color: C.text, fontWeight: 500 }}>{emp.full_name.split(" ")[0]}</div>

                            <div style={{ color: C.textMid }}>Middle Name</div>
                            <div style={{ color: C.textLight }}>Enter Details</div>

                            <div style={{ color: C.textMid }}>* Last Name</div>
                            <div style={{ color: C.text, fontWeight: 500 }}>{emp.full_name.split(" ").slice(1).join(" ")}</div>

                            <div style={{ color: C.textMid }}>* Full Name</div>
                            <div style={{ color: C.text, fontWeight: 600 }}>{emp.full_name}</div>

                            <div style={{ color: C.textMid }}>* Joining Date</div>
                            <div style={{ color: C.text, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                                📅 {emp.start_date}
                            </div>

                            <div style={{ color: C.textMid }}>* Email ID</div>
                            <div style={{ color: C.text, fontWeight: 500, wordBreak: "break-all" }}>{emp.email}</div>

                            <div style={{ color: C.textMid }}>* Mobile Number</div>
                            <div style={{ color: C.text, fontWeight: 500 }}>Enter Details</div>
                        </div>
                    </div>

                    <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 6, boxShadow: "0 1px 2px rgba(0,0,0,0.02)" }}>
                        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}`, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: "#334155", background: C.bg }}>
                            Recruiting Manager Details
                        </div>
                        <div style={{ padding: "16px", display: "grid", gridTemplateColumns: "110px 1fr", gap: "12px 8px", fontSize: 'calc(12px * var(--text-scale, 1))' }}>
                            <div style={{ color: C.textMid }}>Manager Name</div>
                            <div style={{ color: C.textLight }}>Enter Details</div>

                            <div style={{ color: C.textMid }}>Manager Email ID</div>
                            <div style={{ color: C.textLight }}>Enter Details</div>

                            <div style={{ color: C.textMid }}>Manager Ticket Id</div>
                            <div style={{ color: C.textLight }}>Enter Details</div>
                        </div>
                    </div>
                </div>

                {/* Center Column: Tabs & Activities */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 6, boxShadow: "0 1px 2px rgba(0,0,0,0.02)", height: "calc(100vh - 140px)", overflow: "hidden" }}>
                    {/* Tabs */}
                    <div style={{ display: "flex", borderBottom: `1px solid ${C.border}`, padding: "0 8px" }}>
                        {["Activities", "Documents", "Form", "Actions"].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab.toLowerCase())}
                                style={{
                                    padding: "12px 20px", background: "none", border: "none", borderBottom: "2px solid",
                                    borderColor: activeTab === tab.toLowerCase() ? "var(--color-primary)" : "transparent",
                                    color: activeTab === tab.toLowerCase() ? "var(--color-primary)" : C.textMid,
                                    fontWeight: activeTab === tab.toLowerCase() ? 600 : 500, fontSize: 'calc(13px * var(--text-scale, 1))', cursor: "pointer"
                                }}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
                        {activeTab === "activities" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                {loading ? (
                                    <div style={{ padding: 40, textAlign: "center", color: C.textLight, fontSize: 'calc(13px * var(--text-scale, 1))' }}>Đang tải...</div>
                                ) : sortedItems.length === 0 ? (
                                    <div style={{ padding: 40, textAlign: "center", color: C.textLight, fontSize: 'calc(13px * var(--text-scale, 1))' }}>Chưa có checklist</div>
                                ) : (
                                    sortedItems.map(item => {
                                        const isDone = item.status === "hoan_thanh";
                                        const isDoing = item.status === "dang_lam";
                                        return (
                                            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", border: `1px solid ${C.border}`, borderRadius: 6 }}>
                                                <div style={{ background: C.borderLight, padding: 6, borderRadius: 4, color: "var(--color-primary)" }}>
                                                    <Mail size={16} />
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: C.text, marginBottom: 2 }}>{item.title}</div>
                                                    <div style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: C.textLight }}>Category<br /><span style={{ color: C.textMid }}>{item.category.replace("_", " ")}</span></div>
                                                </div>
                                                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                        <span style={{
                                                            fontSize: 'calc(11px * var(--text-scale, 1))', fontWeight: 600, padding: "2px 8px", borderRadius: 4, border: "1px solid",
                                                            borderColor: isDone ? "#86efac" : isDoing ? "#fed7aa" : C.border,
                                                            color: isDone ? "#16a34a" : isDoing ? "#ea580c" : C.textMid,
                                                            background: isDone ? "#f0fdf4" : isDoing ? "#fff7ed" : C.bg
                                                        }}>
                                                            {isDone ? "Hoàn tất" : isDoing ? "Đang thực hiện" : "Sắp tới"}
                                                        </span>
                                                        <button style={{ background: "none", border: "none", cursor: "pointer", color: C.textLight, padding: 0 }}><MoreHorizontal size={16} /></button>
                                                    </div>
                                                    <button onClick={() => completeItem(item.id)} style={{ background: "none", border: "none", color: "var(--color-primary)", fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 500, cursor: "pointer" }}>
                                                        {isDone ? "Gửi lại" : isDoing ? "Yêu cầu nộp lại" : "Đổi lịch"}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        )}
                        {activeTab !== "activities" && (
                            <div style={{ padding: 40, textAlign: "center", color: C.textLight, fontSize: 'calc(13px * var(--text-scale, 1))' }}>Tab content for {activeTab}</div>
                        )}
                    </div>
                </div>

                {/* Right Column: Flow/Journey */}
                <div style={{ width: 260, flexShrink: 0, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 6, boxShadow: "0 1px 2px rgba(0,0,0,0.02)", height: "calc(100vh - 140px)", display: "flex", flexDirection: "column" }}>
                    <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}`, fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 600, color: "#334155" }}>
                        Flow/Journey
                    </div>
                    <div style={{ flex: 1, overflowY: "auto", padding: "24px 16px" }}>
                        {sortedItems.map((item, idx) => {
                            const isDone = item.status === "hoan_thanh";
                            const isLast = idx === sortedItems.length - 1;
                            return (
                                <div key={`j_${item.id}`} style={{ display: "flex", gap: 16, position: "relative", paddingBottom: 24 }}>
                                    {!isLast && (
                                        <div style={{ position: "absolute", left: 5, top: 12, bottom: -12, width: 2, background: isDone ? "#22c55e" : C.border }} />
                                    )}
                                    <div style={{
                                        width: 12, height: 12, borderRadius: "50%", background: isDone ? "#22c55e" : C.border,
                                        border: "2px solid white", boxShadow: "0 0 0 1px " + (isDone ? "#22c55e" : C.border),
                                        position: "relative", zIndex: 1, marginTop: 2
                                    }} />
                                    <div style={{ marginTop: -2 }}>
                                        <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 600, color: "#334155" }}>{item.title}</div>
                                        <div style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: isDone ? C.textMid : "var(--color-primary)", fontWeight: isDone ? 400 : 500, marginTop: 2 }}>
                                            {item.deadline_date} {isDone ? "" : "Sắp tới"}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};
