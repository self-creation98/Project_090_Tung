import React, { useState } from "react";
import { CheckCircle2, Clock, AlertTriangle, Filter, Plus } from "lucide-react";
import { Avatar } from "../../common";

export function TabTasks({ emp }) {
    const [filter, setFilter] = useState("all"); // all, overdue, this_week, done

    const tasks = [
        { id: 1, title: "Đọc sổ tay văn hóa công ty", status: "done", deadline: "Tuần trước", assignee: emp.full_name },
        { id: 2, title: "Cài đặt môi trường Dev", status: "done", deadline: "Tuần trước", assignee: emp.full_name },
        { id: 3, title: "Gửi hồ sơ thuế", status: "overdue", deadline: "Quá hạn 2 ngày", assignee: emp.full_name },
        { id: 4, title: "1:1 với Buddy", status: "pending", deadline: "Trong 2 ngày tới", assignee: emp.buddy_name || "Buddy" },
        { id: 5, title: "Hoàn thành khóa Security Training", status: "pending", deadline: "Tuần tới", assignee: emp.full_name },
    ];

    const filteredTasks = tasks.filter(t => {
        if (filter === "all") return true;
        if (filter === "overdue") return t.status === "overdue";
        if (filter === "this_week") return t.status === "pending" && t.deadline.includes("ngày tới");
        if (filter === "done") return t.status === "done";
        return true;
    });

    return (
        <div style={{ padding: "24px 0" }}>
            {/* Filter Bar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div style={{ display: "flex", gap: 12 }}>
                    {[
                        { id: "all", label: "Tất cả" },
                        { id: "overdue", label: "Quá hạn (1)" },
                        { id: "this_week", label: "Tuần này (1)" },
                        { id: "done", label: "Đã xong" }
                    ].map(f => (
                        <button
                            key={f.id}
                            onClick={() => setFilter(f.id)}
                            style={{
                                padding: "6px 14px",
                                background: filter === f.id ? "#EEF2FF" : "white",
                                border: `1px solid ${filter === f.id ? "#818CF8" : "#E5E7EB"}`,
                                borderRadius: 20,
                                fontSize: 13,
                                fontWeight: filter === f.id ? 600 : 500,
                                color: filter === f.id ? "#4338CA" : "#4B5563",
                                cursor: "pointer",
                                transition: "all 150ms ease"
                            }}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
                
                <div style={{ display: "flex", gap: 12 }}>
                    <button style={{ display: "flex", alignItems: "center", gap: 6, background: "white", border: "1px solid #D1D5DB", padding: "6px 14px", borderRadius: 6, fontSize: 13, fontWeight: 500, color: "#374151", cursor: "pointer" }}>
                        <Filter size={14} /> Filter
                    </button>
                    <button style={{ display: "flex", alignItems: "center", gap: 6, background: "#4F46E5", border: "none", padding: "6px 14px", borderRadius: 6, fontSize: 13, fontWeight: 500, color: "white", cursor: "pointer" }}>
                        <Plus size={14} /> Thêm task
                    </button>
                </div>
            </div>

            {/* Task List */}
            <div style={{ background: "white", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                {filteredTasks.length === 0 ? (
                    <div style={{ padding: 40, textAlign: "center", color: "#6B7280", fontSize: 14 }}>Không có task nào thỏa mãn bộ lọc.</div>
                ) : (
                    filteredTasks.map((t, idx) => (
                        <div key={t.id} style={{ display: "flex", alignItems: "center", padding: "16px 20px", borderBottom: idx < filteredTasks.length - 1 ? "1px solid #F3F4F6" : "none", transition: "background 150ms", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"} onMouseLeave={e => e.currentTarget.style.background = "white"}>
                            {/* Checkbox */}
                            <div style={{ marginRight: 16 }}>
                                {t.status === "done" ? (
                                    <CheckCircle2 size={24} color="#10B981" />
                                ) : t.status === "overdue" ? (
                                    <AlertTriangle size={24} color="#EF4444" />
                                ) : (
                                    <div style={{ width: 22, height: 22, borderRadius: "50%", border: "2px solid #D1D5DB" }} />
                                )}
                            </div>
                            
                            {/* Content */}
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 15, fontWeight: 500, color: t.status === "done" ? "#9CA3AF" : "#111827", textDecoration: t.status === "done" ? "line-through" : "none" }}>{t.title}</div>
                            </div>
                            
                            {/* Assignee & Deadline */}
                            <div style={{ display: "flex", alignItems: "center", gap: 24, minWidth: 200, justifyContent: "flex-end" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <Avatar name={t.assignee} size={24} />
                                    <span style={{ fontSize: 13, color: "#4B5563" }}>{t.assignee}</span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: t.status === "overdue" ? "#EF4444" : "#6B7280", fontWeight: t.status === "overdue" ? 600 : 400, width: 120, justifyContent: "flex-end" }}>
                                    {t.status === "overdue" ? <AlertTriangle size={14} /> : <Clock size={14} />}
                                    {t.deadline}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
