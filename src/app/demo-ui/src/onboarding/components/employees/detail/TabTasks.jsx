import { C } from "../../../theme";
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
                                background: filter === f.id ? C.navyFaint : C.bgCard,
                                border: `1px solid ${filter === f.id ? "#818CF8" : C.border}`,
                                borderRadius: 20,
                                fontSize: 'calc(13px * var(--text-scale, 1))',
                                fontWeight: filter === f.id ? 600 : 500,
                                color: filter === f.id ? "#4338CA" : C.textMid,
                                cursor: "pointer",
                                transition: "all 150ms ease"
                            }}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
                
                <div style={{ display: "flex", gap: 12 }}>
                    <button style={{ display: "flex", alignItems: "center", gap: 6, background: C.bgCard, border: "1px solid #D1D5DB", padding: "6px 14px", borderRadius: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500, color: C.text, cursor: "pointer" }}>
                        <Filter size={14} /> Filter
                    </button>
                    <button style={{ display: "flex", alignItems: "center", gap: 6, background: C.navy, border: "none", padding: "6px 14px", borderRadius: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500, color: C.bgCard, cursor: "pointer" }}>
                        <Plus size={14} /> Thêm task
                    </button>
                </div>
            </div>

            {/* Task List */}
            <div style={{ background: C.bgCard, borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                {filteredTasks.length === 0 ? (
                    <div style={{ padding: 40, textAlign: "center", color: C.textMid, fontSize: 'calc(14px * var(--text-scale, 1))' }}>Không có task nào thỏa mãn bộ lọc.</div>
                ) : (
                    filteredTasks.map((t, idx) => (
                        <div key={t.id} style={{ display: "flex", alignItems: "center", padding: "16px 20px", borderBottom: idx < filteredTasks.length - 1 ? "1px solid #F3F4F6" : "none", transition: "background 150ms", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = C.bgCard}>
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
                                <div style={{ fontSize: 'calc(15px * var(--text-scale, 1))', fontWeight: 500, color: t.status === "done" ? C.textLight : C.text, textDecoration: t.status === "done" ? "line-through" : "none" }}>{t.title}</div>
                            </div>
                            
                            {/* Assignee & Deadline */}
                            <div style={{ display: "flex", alignItems: "center", gap: 24, minWidth: 200, justifyContent: "flex-end" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <Avatar name={t.assignee} size={24} />
                                    <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid }}>{t.assignee}</span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 'calc(13px * var(--text-scale, 1))', color: t.status === "overdue" ? "#EF4444" : C.textMid, fontWeight: t.status === "overdue" ? 600 : 400, width: 120, justifyContent: "flex-end" }}>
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
