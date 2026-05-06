import React from "react";
import { UserPlus, BookOpen, Calendar as CalendarIcon, CheckCircle, Mail } from "lucide-react";
import { formatRelativeTime } from "../../../utils/formatRelativeTime";

export function TabTimeline({ emp }) {
    const events = [
        { id: 1, type: "milestone", icon: <UserPlus size={16} />, color: "#4F46E5", title: "Gia nhập công ty", date: emp.start_date, desc: `Vị trí ${emp.role} - Phòng ${emp.department}` },
        { id: 2, type: "task", icon: <Mail size={16} />, color: "#10B981", title: "Gửi Email Welcome", date: emp.start_date, desc: "Đã gửi email chào mừng tự động" },
        { id: 3, type: "task", icon: <BookOpen size={16} />, color: "#10B981", title: "Hoàn thành Culture 101", date: emp.start_date, desc: "Hoàn thành bài kiểm tra hội nhập đạt 95%" },
        { id: 4, type: "meeting", icon: <CalendarIcon size={16} />, color: "#F59E0B", title: "1:1 Manager lần đầu", date: "Sắp diễn ra", desc: "Với Nguyễn Văn Quản Lý" },
        { id: 5, type: "milestone", icon: <CheckCircle size={16} />, color: "#6B7280", title: "Hoàn thành 30 ngày", date: "Dự kiến", desc: "Kết thúc chương trình hội nhập" },
    ];

    return (
        <div style={{ padding: "24px 0", maxWidth: 800, margin: "0 auto" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 32 }}>Hành trình Onboarding</h2>
            
            <div style={{ position: "relative" }}>
                {/* Vertical Line */}
                <div style={{ position: "absolute", top: 16, bottom: 16, left: 24, width: 2, background: "#E5E7EB" }} />

                <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
                    {events.map((ev, idx) => (
                        <div key={ev.id} style={{ display: "flex", gap: 24, position: "relative", zIndex: 1 }}>
                            {/* Dot */}
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 48, height: 48, borderRadius: "50%", background: "white", border: `2px solid ${ev.color}`, color: ev.color, flexShrink: 0 }}>
                                {ev.icon}
                            </div>
                            
                            {/* Card */}
                            <div style={{ flex: 1, background: "white", borderRadius: 12, border: "1px solid #E5E7EB", padding: 20, boxShadow: "0 1px 2px rgba(0,0,0,0.05)", transition: "transform 150ms ease", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.transform = "translateX(4px)"} onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                                    <div style={{ fontSize: 16, fontWeight: 600, color: "#111827" }}>{ev.title}</div>
                                    <div style={{ fontSize: 13, color: "#6B7280", fontWeight: 500, background: "#F3F4F6", padding: "2px 8px", borderRadius: 12 }}>
                                        {ev.date === emp.start_date ? formatRelativeTime(ev.date) : ev.date}
                                    </div>
                                </div>
                                <div style={{ fontSize: 14, color: "#4B5563" }}>{ev.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
