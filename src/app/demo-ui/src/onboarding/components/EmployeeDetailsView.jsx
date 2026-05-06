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
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 16, borderBottom: "1px solid #e2e8f0", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#64748b" }}>
                    <span style={{ cursor: "pointer", hover: { color: "var(--color-primary)" } }} onClick={onBack}>Candidate List</span>
                    <ChevronRight size={14} />
                    <span style={{ color: "#0f172a", fontWeight: 600 }}>{emp.full_name}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 13, color: "#475569" }}>Status :</span>
                    <Badge color={emp.onboarding_status === "completed" ? "green" : emp.onboarding_status === "in_progress" ? "blue" : "gray"}>
                        {emp.onboarding_status === "completed" ? "Completed" : emp.onboarding_status === "in_progress" ? "In progress" : "Upcoming"}
                    </Badge>
                    <Btn size="sm">Update Candidate</Btn>
                    <button style={{ background: "transparent", border: "none", cursor: "pointer", color: "#64748b", display: "flex" }}><MoreHorizontal size={18} /></button>
                </div>
            </div>

            {/* 3 Column Layout */}
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flex: 1, overflow: "hidden" }}>
                
                {/* Left Column: Profile */}
                <div style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 6, padding: "16px", boxShadow: "0 1px 2px rgba(0,0,0,0.02)" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "100px 1fr", gap: "12px 8px", fontSize: 12 }}>
                            <div style={{ color: "#64748b" }}>* First Name</div>
                            <div style={{ color: "#0f172a", fontWeight: 500 }}>{emp.full_name.split(" ")[0]}</div>
                            
                            <div style={{ color: "#64748b" }}>Middle Name</div>
                            <div style={{ color: "#94a3b8" }}>Enter Details</div>
                            
                            <div style={{ color: "#64748b" }}>* Last Name</div>
                            <div style={{ color: "#0f172a", fontWeight: 500 }}>{emp.full_name.split(" ").slice(1).join(" ")}</div>
                            
                            <div style={{ color: "#64748b" }}>* Full Name</div>
                            <div style={{ color: "#0f172a", fontWeight: 600 }}>{emp.full_name}</div>
                            
                            <div style={{ color: "#64748b" }}>* Joining Date</div>
                            <div style={{ color: "#0f172a", fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                                📅 {emp.start_date}
                            </div>
                            
                            <div style={{ color: "#64748b" }}>* Email ID</div>
                            <div style={{ color: "#0f172a", fontWeight: 500, wordBreak: "break-all" }}>{emp.email}</div>
                            
                            <div style={{ color: "#64748b" }}>* Mobile Number</div>
                            <div style={{ color: "#0f172a", fontWeight: 500 }}>Enter Details</div>
                        </div>
                    </div>
                    
                    <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 6, boxShadow: "0 1px 2px rgba(0,0,0,0.02)" }}>
                        <div style={{ padding: "12px 16px", borderBottom: "1px solid #e2e8f0", fontSize: 13, fontWeight: 600, color: "#334155", background: "#f8fafc" }}>
                            Recruiting Manager Details
                        </div>
                        <div style={{ padding: "16px", display: "grid", gridTemplateColumns: "110px 1fr", gap: "12px 8px", fontSize: 12 }}>
                            <div style={{ color: "#64748b" }}>Manager Name</div>
                            <div style={{ color: "#94a3b8" }}>Enter Details</div>
                            
                            <div style={{ color: "#64748b" }}>Manager Email ID</div>
                            <div style={{ color: "#94a3b8" }}>Enter Details</div>
                            
                            <div style={{ color: "#64748b" }}>Manager Ticket Id</div>
                            <div style={{ color: "#94a3b8" }}>Enter Details</div>
                        </div>
                    </div>
                </div>

                {/* Center Column: Tabs & Activities */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "white", border: "1px solid #e2e8f0", borderRadius: 6, boxShadow: "0 1px 2px rgba(0,0,0,0.02)", height: "calc(100vh - 140px)", overflow: "hidden" }}>
                    {/* Tabs */}
                    <div style={{ display: "flex", borderBottom: "1px solid #e2e8f0", padding: "0 8px" }}>
                        {["Activities", "Documents", "Form", "Actions"].map(tab => (
                            <button 
                                key={tab}
                                onClick={() => setActiveTab(tab.toLowerCase())}
                                style={{
                                    padding: "12px 20px", background: "none", border: "none", borderBottom: "2px solid",
                                    borderColor: activeTab === tab.toLowerCase() ? "var(--color-primary)" : "transparent",
                                    color: activeTab === tab.toLowerCase() ? "var(--color-primary)" : "#64748b",
                                    fontWeight: activeTab === tab.toLowerCase() ? 600 : 500, fontSize: 13, cursor: "pointer"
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
                                    <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontSize: 13 }}>Đang tải...</div>
                                ) : sortedItems.length === 0 ? (
                                    <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontSize: 13 }}>Chưa có checklist</div>
                                ) : (
                                    sortedItems.map(item => {
                                        const isDone = item.status === "hoan_thanh";
                                        const isDoing = item.status === "dang_lam";
                                        return (
                                            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", border: "1px solid #e2e8f0", borderRadius: 6 }}>
                                                <div style={{ background: "#f1f5f9", padding: 6, borderRadius: 4, color: "var(--color-primary)" }}>
                                                    <Mail size={16} />
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontSize: 13, fontWeight: 600, color: "#1e293b", marginBottom: 2 }}>{item.title}</div>
                                                    <div style={{ fontSize: 11, color: "#94a3b8" }}>Category<br/><span style={{ color: "#475569" }}>{item.category.replace("_", " ")}</span></div>
                                                </div>
                                                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                        <span style={{ 
                                                            fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 4, border: "1px solid",
                                                            borderColor: isDone ? "#86efac" : isDoing ? "#fed7aa" : "#e2e8f0",
                                                            color: isDone ? "#16a34a" : isDoing ? "#ea580c" : "#64748b",
                                                            background: isDone ? "#f0fdf4" : isDoing ? "#fff7ed" : "#f8fafc"
                                                        }}>
                                                            {isDone ? "Complete" : isDoing ? "In Progress" : "Upcoming"}
                                                        </span>
                                                        <button style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 0 }}><MoreHorizontal size={16} /></button>
                                                    </div>
                                                    <button onClick={() => completeItem(item.id)} style={{ background: "none", border: "none", color: "var(--color-primary)", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
                                                        {isDone ? "Retrigger" : isDoing ? "Ask to resubmit" : "Reschedule"}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        )}
                        {activeTab !== "activities" && (
                            <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontSize: 13 }}>Tab content for {activeTab}</div>
                        )}
                    </div>
                </div>

                {/* Right Column: Flow/Journey */}
                <div style={{ width: 260, flexShrink: 0, background: "white", border: "1px solid #e2e8f0", borderRadius: 6, boxShadow: "0 1px 2px rgba(0,0,0,0.02)", height: "calc(100vh - 140px)", display: "flex", flexDirection: "column" }}>
                    <div style={{ padding: "12px 16px", borderBottom: "1px solid #e2e8f0", fontSize: 12, fontWeight: 600, color: "#334155" }}>
                        Flow/Journey
                    </div>
                    <div style={{ flex: 1, overflowY: "auto", padding: "24px 16px" }}>
                        {sortedItems.map((item, idx) => {
                            const isDone = item.status === "hoan_thanh";
                            const isLast = idx === sortedItems.length - 1;
                            return (
                                <div key={`j_${item.id}`} style={{ display: "flex", gap: 16, position: "relative", paddingBottom: 24 }}>
                                    {!isLast && (
                                        <div style={{ position: "absolute", left: 5, top: 12, bottom: -12, width: 2, background: isDone ? "#22c55e" : "#e2e8f0" }} />
                                    )}
                                    <div style={{ 
                                        width: 12, height: 12, borderRadius: "50%", background: isDone ? "#22c55e" : "#e2e8f0", 
                                        border: "2px solid white", boxShadow: "0 0 0 1px " + (isDone ? "#22c55e" : "#e2e8f0"),
                                        position: "relative", zIndex: 1, marginTop: 2
                                    }} />
                                    <div style={{ marginTop: -2 }}>
                                        <div style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>{item.title}</div>
                                        <div style={{ fontSize: 11, color: isDone ? "#64748b" : "var(--color-primary)", fontWeight: isDone ? 400 : 500, marginTop: 2 }}>
                                            {item.deadline_date} {isDone ? "" : "Upcoming"}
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
