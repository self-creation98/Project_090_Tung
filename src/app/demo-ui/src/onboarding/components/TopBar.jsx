import { useState, useRef } from "react";
import { ChevronRight, Home, Search, Bell } from "lucide-react";
import { NotificationDropdown } from "./NotificationDropdown";

export const TopBar = ({ pageName, onOpenSearch }) => {
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const bellRef = useRef(null);

    const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const shortcutKeys = isMac ? ['⌘', 'K'] : ['Ctrl', 'K'];

    return (
        <div style={{ position: "sticky", top: 0, zIndex: 50, height: 56, background: "rgba(255, 255, 255, 0.85)", backdropFilter: "blur(12px)", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px" }}>
            {/* Left: Breadcrumb */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "#64748b", fontWeight: 500 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 6, background: "#f8fafc", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"} onMouseLeave={e => e.currentTarget.style.background = "#f8fafc"}>
                    <Home size={16} />
                </div>
                <ChevronRight size={14} />
                <span style={{ color: "#0f172a", fontWeight: 700 }}>{pageName}</span>
            </div>

            {/* Right: Actions */}
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                {/* Search Trigger */}
                <div 
                    onClick={onOpenSearch}
                    style={{ width: 280, height: 36, background: "#f1f5f9", borderRadius: 8, display: "flex", alignItems: "center", padding: "0 12px", cursor: "pointer", border: "1px solid transparent", transition: "all .2s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#e2e8f0"; e.currentTarget.style.borderColor = "#cbd5e1" }}
                    onMouseLeave={e => { e.currentTarget.style.background = "#f1f5f9"; e.currentTarget.style.borderColor = "transparent" }}
                >
                    <Search size={16} color="#64748b" style={{ marginRight: 8 }} />
                    <span style={{ fontSize: 13, color: "#64748b", flex: 1 }}>Tìm nhân viên, tài liệu...</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        {shortcutKeys.map((key, i) => (
                            <kbd key={i} style={{ 
                                fontSize: 11, 
                                background: "transparent", 
                                padding: "1px 5px", 
                                borderRadius: 6, 
                                color: "#9CA3AF", 
                                fontWeight: 500, 
                                border: "1px solid rgba(0, 0, 0, 0.08)", 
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

                <div style={{ width: 1, height: 24, background: "#e2e8f0" }} />

                {/* Notifications */}
                <div style={{ position: "relative" }}>
                    <div 
                        ref={bellRef}
                        onClick={() => setIsNotifOpen(!isNotifOpen)}
                        style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: "50%", background: isNotifOpen ? "#f1f5f9" : "transparent", cursor: "pointer", transition: "background .2s", position: "relative" }}
                        onMouseEnter={e => { if (!isNotifOpen) e.currentTarget.style.background = "#f8fafc" }}
                        onMouseLeave={e => { if (!isNotifOpen) e.currentTarget.style.background = "transparent" }}
                    >
                        <Bell size={18} color="#475569" />
                        <div style={{ position: "absolute", top: 6, right: 6, width: 8, height: 8, background: "#ef4444", borderRadius: "50%", border: "2px solid white" }} />
                    </div>
                    <NotificationDropdown isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} anchorEl={bellRef.current} />
                </div>
            </div>
        </div>
    );
};
