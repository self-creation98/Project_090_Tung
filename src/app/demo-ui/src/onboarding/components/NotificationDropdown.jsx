import { useState, useRef, useEffect, useCallback } from "react";
import { Bell, Loader2, InboxIcon } from "lucide-react";
import { C } from "../theme";
import { apiClient } from "../apiClient";

/**
 * Format thời gian tương đối (vd: "5 phút trước", "2 giờ trước").
 */
function timeAgo(dateStr) {
    const now = new Date();
    const d = new Date(dateStr);
    const diffMs = now - d;
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Vừa xong";
    if (diffMin < 60) return `${diffMin} phút trước`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} giờ trước`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay === 1) return "Hôm qua";
    if (diffDay < 7) return `${diffDay} ngày trước`;
    return d.toLocaleDateString("vi-VN");
}

/**
 * Map category → icon color
 */
function categoryColor(cat) {
    switch (cat) {
        case "warning": return "#f59e0b";
        case "error":   return "#ef4444";
        case "success": return "#22c55e";
        default:        return "#7C7CF7";
    }
}

export const NotificationDropdown = ({ isOpen, onClose, anchorEl, onUnreadCountChange }) => {
    const dropdownRef = useRef(null);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (isOpen && dropdownRef.current && !dropdownRef.current.contains(e.target) && anchorEl && !anchorEl.contains(e.target)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, onClose, anchorEl]);

    // Fetch notifications when dropdown opens
    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await apiClient.getNotifications();
            if (res.success) {
                setNotifications(res.data || []);
                if (onUnreadCountChange) onUnreadCountChange(res.unread_count || 0);
            } else {
                setError(res.error || "Không thể tải thông báo");
            }
        } catch {
            setError("Không thể kết nối server");
        } finally {
            setLoading(false);
        }
    }, [onUnreadCountChange]);

    useEffect(() => {
        if (isOpen) fetchNotifications();
    }, [isOpen, fetchNotifications]);

    // Mark all as read
    const handleMarkAllRead = async () => {
        try {
            const res = await apiClient.markAllNotificationsRead();
            if (res.success) {
                setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                if (onUnreadCountChange) onUnreadCountChange(0);
            }
        } catch {
            // silent fail
        }
    };

    // Mark single as read
    const handleMarkRead = async (id) => {
        try {
            const res = await apiClient.markNotificationRead(id);
            if (res.success) {
                setNotifications(prev =>
                    prev.map(n => n.id === id ? { ...n, read: true } : n)
                );
                if (onUnreadCountChange) {
                    const newUnread = notifications.filter(n => !n.read && n.id !== id).length;
                    onUnreadCountChange(newUnread);
                }
            }
        } catch {
            // silent fail
        }
    };

    if (!isOpen) return null;

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div ref={dropdownRef} style={{ position: "absolute", top: "100%", right: 0, marginTop: 8, width: 384, background: C.bgCard, borderRadius: 12, boxShadow: "0 10px 40px -10px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.05)", zIndex: 100, animation: "fadeIn .15s ease-out", overflow: "hidden" }}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid #f1f5f9" }}>
                <h3 style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 700, margin: 0, color: C.text }}>Thông báo</h3>
                {unreadCount > 0 && (
                    <button
                        style={{ background: "none", border: "none", color: "#7C7CF7", fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, cursor: "pointer" }}
                        onClick={handleMarkAllRead}
                    >
                        Đánh dấu đã đọc
                    </button>
                )}
            </div>

            {/* Body */}
            <div style={{ maxHeight: 360, overflowY: "auto" }}>
                {loading && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 40, color: C.textMid }}>
                        <Loader2 size={20} style={{ animation: "spin 1s linear infinite", marginRight: 8 }} />
                        <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))' }}>Đang tải...</span>
                    </div>
                )}

                {!loading && error && (
                    <div style={{ padding: "32px 20px", textAlign: "center", color: C.textLight, fontSize: 'calc(13px * var(--text-scale, 1))' }}>
                        {error}
                    </div>
                )}

                {!loading && !error && notifications.length === 0 && (
                    <div style={{ padding: "40px 20px", textAlign: "center", color: C.textLight }}>
                        <Bell size={32} style={{ marginBottom: 12, opacity: 0.3 }} />
                        <p style={{ margin: 0, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, color: C.textMid }}>Không có thông báo</p>
                        <p style={{ margin: "4px 0 0", fontSize: 'calc(12px * var(--text-scale, 1))' }}>Bạn sẽ nhận thông báo khi có sự kiện mới</p>
                    </div>
                )}

                {!loading && !error && notifications.map((notif) => (
                    <div
                        key={notif.id}
                        onClick={() => !notif.read && handleMarkRead(notif.id)}
                        style={{
                            display: "flex", gap: 12, padding: "16px 20px",
                            borderBottom: "1px solid #f8fafc",
                            background: notif.read ? C.bgCard : C.navyFaint,
                            cursor: notif.read ? "default" : "pointer",
                            transition: "background .2s",
                        }}
                        onMouseEnter={e => { if (!notif.read) e.currentTarget.style.background = C.bg }}
                        onMouseLeave={e => { if (!notif.read) e.currentTarget.style.background = C.navyFaint }}
                    >
                        <div style={{
                            width: 32, height: 32, borderRadius: "50%",
                            background: notif.read ? C.borderLight : C.navyFaint,
                            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        }}>
                            <Bell size={16} color={notif.read ? C.textLight : categoryColor(notif.category)} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, color: C.text, margin: "0 0 4px 0" }}>{notif.title}</p>
                            <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, margin: "0 0 6px 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{notif.message}</p>
                            <p style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: C.textLight, margin: 0 }}>{timeAgo(notif.created_at)}</p>
                        </div>
                        {!notif.read && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#7C7CF7", alignSelf: "center", marginLeft: "auto", flexShrink: 0 }} />}
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div style={{ padding: "12px 20px", textAlign: "center", background: C.bg, borderTop: `1px solid ${C.border}` }}>
                <button style={{ background: "none", border: "none", color: C.textMid, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, cursor: "pointer" }}>Xem tất cả thông báo</button>
            </div>
        </div>
    );
};
