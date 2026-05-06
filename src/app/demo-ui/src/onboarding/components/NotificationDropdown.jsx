import { useRef, useEffect } from "react";
import { Bell } from "lucide-react";

export const NotificationDropdown = ({ isOpen, onClose, anchorEl }) => {
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (isOpen && dropdownRef.current && !dropdownRef.current.contains(e.target) && anchorEl && !anchorEl.contains(e.target)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, onClose, anchorEl]);

    if (!isOpen) return null;

    const MOCK_NOTIFICATIONS = [
        { id: 1, title: "Nhân viên mới cần duyệt", message: "Trần Văn A vừa hoàn thành pre-boarding.", time: "10 phút trước", read: false },
        { id: 2, title: "Lỗi hệ thống", message: "Quá trình đồng bộ dữ liệu với Slack thất bại.", time: "2 giờ trước", read: false },
        { id: 3, title: "Nhắc nhở tự động", message: "Đã gửi 3 email nhắc nhở quá hạn.", time: "Hôm qua", read: true },
    ];

    return (
        <div ref={dropdownRef} style={{ position: "absolute", top: "100%", right: 0, marginTop: 8, width: 384, background: "white", borderRadius: 12, boxShadow: "0 10px 40px -10px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.05)", zIndex: 100, animation: "fadeIn .15s ease-out", overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid #f1f5f9" }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "#1e293b" }}>Thông báo</h3>
                <button style={{ background: "none", border: "none", color: "#7C7CF7", fontSize: 13, fontWeight: 600, cursor: "pointer" }} onClick={onClose}>
                    Đánh dấu đã đọc
                </button>
            </div>
            <div style={{ maxHeight: 360, overflowY: "auto" }}>
                {MOCK_NOTIFICATIONS.map((notif) => (
                    <div key={notif.id} style={{ display: "flex", gap: 12, padding: "16px 20px", borderBottom: "1px solid #f8fafc", background: notif.read ? "white" : "#F0F4FF", cursor: "pointer", transition: "background .2s" }} onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: notif.read ? "#f1f5f9" : "#E0E7FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <Bell size={16} color={notif.read ? "#94a3b8" : "#7C7CF7"} />
                        </div>
                        <div>
                            <p style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", margin: "0 0 4px 0" }}>{notif.title}</p>
                            <p style={{ fontSize: 13, color: "#475569", margin: "0 0 6px 0" }}>{notif.message}</p>
                            <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>{notif.time}</p>
                        </div>
                        {!notif.read && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#7C7CF7", alignSelf: "center", marginLeft: "auto" }} />}
                    </div>
                ))}
            </div>
            <div style={{ padding: "12px 20px", textAlign: "center", background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
                <button style={{ background: "none", border: "none", color: "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Xem tất cả thông báo</button>
            </div>
        </div>
    );
};
