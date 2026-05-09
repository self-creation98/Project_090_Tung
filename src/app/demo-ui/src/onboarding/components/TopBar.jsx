import { useState, useRef, useEffect, useCallback } from "react";
import { ChevronRight, Home, Search, Bell, Menu, Sun, Moon } from "lucide-react";
import { NotificationDropdown } from "./NotificationDropdown";
import { C } from "../theme";
import { apiClient } from "../apiClient";

export const TopBar = ({ pageName, onOpenSearch, uiZoom, setUiZoom, theme, setTheme, isMobile, onToggleMobileSidebar }) => {
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const bellRef = useRef(null);

    // Poll unread count every 60s
    const fetchUnreadCount = useCallback(async () => {
        try {
            const res = await apiClient.getNotifications();
            if (res.success) setUnreadCount(res.unread_count || 0);
        } catch { /* silent */ }
    }, []);

    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 60000);
        return () => clearInterval(interval);
    }, [fetchUnreadCount]);

    const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const shortcutKeys = isMac ? ['⌘', 'K'] : ['Ctrl', 'K'];

    return (
        <div style={{ position: "sticky", top: 0, zIndex: 50, height: 56, background: C.bgCard, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: isMobile ? "0 16px" : "0 26px" }}>
            {/* Left: Breadcrumb / Mobile Menu */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 'calc(14px * var(--text-scale, 1))', color: C.textMid, fontWeight: 500 }}>
                {isMobile && (
                    <button 
                        onClick={onToggleMobileSidebar}
                        style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, marginRight: 8, color: C.text }}
                    >
                        <Menu size={20} />
                    </button>
                )}
                {!isMobile && (
                    <>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 6, background: C.bg, cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = C.borderLight} onMouseLeave={e => e.currentTarget.style.background = C.bg}>
                            <Home size={16} />
                        </div>
                        <ChevronRight size={14} />
                    </>
                )}
                <span style={{ color: C.text, fontWeight: 700, fontSize: isMobile ? 16 : 14 }}>{pageName}</span>
            </div>

            {/* Right: Actions */}
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                {/* Search Trigger */}
                {isMobile ? (
                    <div 
                        onClick={onOpenSearch}
                        style={{ width: 36, height: 36, background: C.borderLight, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                    >
                        <Search size={16} color={C.textMid} />
                    </div>
                ) : (
                    <div 
                        onClick={onOpenSearch}
                        style={{ width: 280, height: 36, background: C.borderLight, borderRadius: 8, display: "flex", alignItems: "center", padding: "0 12px", cursor: "pointer", border: "1px solid transparent", transition: "all .2s" }}
                        onMouseEnter={e => { e.currentTarget.style.background = C.border; e.currentTarget.style.borderColor = C.textLight }}
                        onMouseLeave={e => { e.currentTarget.style.background = C.borderLight; e.currentTarget.style.borderColor = "transparent" }}
                    >
                        <Search size={16} color={C.textMid} style={{ marginRight: 8 }} />
                        <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, flex: 1 }}>Tìm nhân viên, tài liệu...</span>
                        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                            {shortcutKeys.map((key, i) => (
                                <kbd key={i} style={{ 
                                    fontSize: 'calc(11px * var(--text-scale, 1))', 
                                    background: "transparent", 
                                    padding: "1px 5px", 
                                    borderRadius: 6, 
                                    color: C.textLight, 
                                    fontWeight: 500, 
                                    border: `1px solid ${C.border}`, 
                                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    minWidth: 20
                                }}>
                                    {key}
                                </kbd>
                            ))}
                        </div>
                    </div>
                )}

                <div style={{ width: 1, height: 24, background: C.border }} />

                {/* Theme Toggle */}
                {setTheme && (
                    <button
                        onClick={() => setTheme(t => t === "light" ? "dark" : "light")}
                        style={{ width: 36, height: 36, border: "none", background: C.borderLight, cursor: "pointer", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: C.textMid, transition: "all .2s" }}
                        title={theme === "light" ? "Giao diện tối" : "Giao diện sáng"}
                        onMouseEnter={e => e.currentTarget.style.background = C.border}
                        onMouseLeave={e => e.currentTarget.style.background = C.borderLight}
                    >
                        {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
                    </button>
                )}

                {/* Font Size Toggle */}
                {!isMobile && uiZoom && setUiZoom && (
                    <>
                        <div style={{ display: "flex", alignItems: "center", background: C.borderLight, borderRadius: 8, padding: 2, border: "1px solid transparent" }}>
                            <button 
                                onClick={() => setUiZoom(z => Math.max(0.8, z - 0.1))}
                                style={{ width: 28, height: 28, border: "none", background: "transparent", cursor: "pointer", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: C.textMid, fontWeight: 600, fontSize: 'calc(13px * var(--text-scale, 1))', transition: "background .2s" }}
                                title="Thu nhỏ"
                                onMouseEnter={e => e.currentTarget.style.background = C.border}
                                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                            >A-</button>
                            <div style={{ width: 1, height: 16, background: C.border }} />
                            <button 
                                onClick={() => setUiZoom(z => Math.min(1.5, z + 0.1))}
                                style={{ width: 28, height: 28, border: "none", background: "transparent", cursor: "pointer", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: C.textMid, fontWeight: 700, fontSize: 'calc(14px * var(--text-scale, 1))', transition: "background .2s" }}
                                title="Phóng to"
                                onMouseEnter={e => e.currentTarget.style.background = C.border}
                                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                            >A+</button>
                        </div>
                        <div style={{ width: 1, height: 24, background: C.border }} />
                    </>
                )}

                {/* Notifications */}
                <div style={{ position: "relative" }}>
                    <div 
                        ref={bellRef}
                        onClick={() => setIsNotifOpen(!isNotifOpen)}
                        style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: "50%", background: isNotifOpen ? C.borderLight : "transparent", cursor: "pointer", transition: "background .2s", position: "relative" }}
                        onMouseEnter={e => { if (!isNotifOpen) e.currentTarget.style.background = C.borderLight }}
                        onMouseLeave={e => { if (!isNotifOpen) e.currentTarget.style.background = "transparent" }}
                    >
                        <Bell size={18} color={C.textMid} />
                        {unreadCount > 0 && <div style={{ position: "absolute", top: 6, right: 6, width: 8, height: 8, background: C.danger, borderRadius: "50%", border: `2px solid ${C.bgCard}` }} />}
                    </div>
                    <NotificationDropdown isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} anchorEl={bellRef.current} onUnreadCountChange={setUnreadCount} />
                </div>
            </div>
        </div>
    );
};
