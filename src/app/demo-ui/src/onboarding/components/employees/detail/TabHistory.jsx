import { C } from "../../../theme";
import React from "react";
import { Avatar } from "../../common";
import { formatRelativeTime } from "../../../utils/formatRelativeTime";
import { Search, Filter } from "lucide-react";

export function TabHistory({ emp }) {
    const logs = [
        { id: 1, action: "Cập nhật trạng thái Onboarding thành Đang onboard", actor: "Nguyễn HR", time: "2 giờ trước", avatar: "N" },
        { id: 2, action: "Thêm ghi chú: 'Cần hỗ trợ setup Macbook'", actor: "Trần IT", time: "Hôm qua lúc 14:30", avatar: "T" },
        { id: 3, action: "Gán Buddy: Lê Nhân Viên", actor: "Hệ thống", time: "2 ngày trước", avatar: "S" },
        { id: 4, action: "Gửi email Welcome kèm link đăng nhập", actor: "Hệ thống", time: "2 ngày trước", avatar: "S" },
        { id: 5, action: "Tạo mới hồ sơ nhân sự", actor: "Nguyễn HR", time: "3 ngày trước", avatar: "N" },
    ];

    return (
        <div style={{ padding: "24px 0", maxWidth: 800, margin: "0 auto" }}>
            
            {/* Filter & Search */}
            <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
                <div style={{ flex: 1, position: "relative" }}>
                    <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.textLight }}>
                        <Search size={16} />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Tìm kiếm lịch sử..." 
                        style={{ width: "100%", height: 40, paddingLeft: 36, paddingRight: 16, border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', outline: "none", boxSizing: "border-box", transition: "border-color 150ms ease" }}
                        onFocus={e => e.currentTarget.style.borderColor = C.navy} 
                        onBlur={e => e.currentTarget.style.borderColor = C.border}
                    />
                </div>
                <button style={{ display: "flex", alignItems: "center", gap: 8, background: C.bgCard, border: "1px solid #D1D5DB", padding: "0 16px", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.text, cursor: "pointer" }}>
                    <Filter size={16} /> Lọc
                </button>
            </div>

            {/* Log Feed */}
            <div style={{ background: C.bgCard, borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                {logs.map((log, idx) => (
                    <div key={log.id} style={{ display: "flex", gap: 16, padding: "20px", borderBottom: idx < logs.length - 1 ? "1px solid #F3F4F6" : "none", transition: "background 150ms", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = C.bgCard}>
                        <Avatar name={log.avatar} size={36} />
                        <div>
                            <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.text, lineHeight: 1.5 }}>
                                <span style={{ fontWeight: 600 }}>{log.actor}</span> đã {log.action.toLowerCase()}
                            </div>
                            <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, marginTop: 4 }}>
                                {log.time}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
