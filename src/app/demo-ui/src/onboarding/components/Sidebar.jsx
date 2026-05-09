import { useState } from "react";
import { Avatar } from "./common";
import { LayoutDashboard, Users, ClipboardList, BookOpen, Activity, Lightbulb, Bell, MoreVertical, LogOut, Settings, Palette, ChevronLeft, ChevronRight, Gamepad2, Sparkles, MessageSquare, X } from "lucide-react";
import { C } from "../theme";

const MENU = [
    { id: "dashboard", icon: LayoutDashboard, label: "Bảng điều khiển", roles: ["hr_admin", "quan_ly"], group: "QUẢN LÝ" },
    { id: "employees", icon: Users, label: "Nhân viên", roles: ["hr_admin"], group: "QUẢN LÝ" },
    { id: "team", icon: Users, label: "Đội nhóm của tôi", roles: ["quan_ly"], group: "QUẢN LÝ" },
    { id: "preboarding_admin", icon: ClipboardList, label: "Hồ sơ", roles: ["hr_admin"], group: "QUẢN LÝ" },

    { id: "knowledge", icon: BookOpen, label: "Cơ sở tri thức", roles: ["hr_admin"], group: "KIẾN THỨC & AI" },
    { id: "bottleneck", icon: Activity, label: "Phân tích nghẽn", roles: ["hr_admin"], group: "KIẾN THỨC & AI" },
    { id: "content_gaps", icon: Lightbulb, label: "Khoảng trống nội dung", roles: ["hr_admin"], group: "KIẾN THỨC & AI" },

    { id: "reminders", icon: Bell, label: "Nhắc nhở", roles: ["hr_admin"], group: "THÔNG BÁO" },

    { id: "welcome", icon: LayoutDashboard, label: "Trang chủ", roles: ["nhan_vien_moi"] },
    { id: "checklist", icon: ClipboardList, label: "Checklist của tôi", roles: ["nhan_vien_moi", "quan_ly"] },
    { id: "preboarding", icon: ClipboardList, label: "Hồ sơ giấy tờ", roles: ["nhan_vien_moi"] },
    { id: "chat", icon: MessageSquare, label: "Hỏi đáp AI", roles: ["nhan_vien_moi", "it_admin"], dividerBefore: true },
];

const LogoSvg = () => (
    <span style={{ fontSize: 'calc(16px * var(--text-scale, 1))' }}>🚀</span>
);

export const Sidebar = ({ active, onNav, user, onLogout, checklistProgress, collapsed, onToggleCollapse, isMobile, mobileOpen, onCloseMobile }) => {
    const [profileOpen, setProfileOpen] = useState(false);

    let allowed = MENU.filter(menu => menu.roles.includes(user?.vai_tro));

    allowed = allowed.map(m => {
        if (m.id === "team") return { ...m, id: "employees" };
        if (m.id === "preboarding_admin") return { ...m, id: "preboarding" };
        return m;
    });

    const isNewHire = user?.vai_tro === "nhan_vien_moi";
    const roleLabel = { hr_admin: "HR Admin", quan_ly: "Quản lý", nhan_vien_moi: "Nhân viên mới", it_admin: "IT Admin" };

    const nvTotal = checklistProgress?.total ?? 5;
    const nvDone = checklistProgress?.done ?? 2;
    const checklistRemaining = nvTotal - nvDone;

    const effectiveCollapsed = isMobile ? false : collapsed;
    const sidebarWidth = effectiveCollapsed ? 68 : 256;

    // Grouping for admins
    const groupedMenu = {};
    if (!isNewHire) {
        allowed.forEach(item => {
            if (!groupedMenu[item.group]) groupedMenu[item.group] = [];
            groupedMenu[item.group].push(item);
        });
    }

    const daysUntilStart = user?.start_date ? Math.ceil((new Date() - new Date(user.start_date)) / 86400000) : 3;

    return (
        <aside style={{
            width: sidebarWidth,
            background: C.bg,
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
            position: isMobile ? "fixed" : "sticky",
            top: 0,
            left: 0,
            height: "100vh",
            borderRight: `1px solid ${C.border}`,
            transition: "transform .3s ease, width .2s ease",
            transform: isMobile ? (mobileOpen ? "translateX(0)" : "translateX(-100%)") : "none",
            overflow: "visible",
            zIndex: 100
        }}>
            {/* Header / Logo */}
            <div style={{ padding: effectiveCollapsed ? "20px 14px 14px" : "32px 20px 20px", position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: effectiveCollapsed ? "center" : "flex-start" }}>
                    <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: 8, background: C.bgCard, boxShadow: "0 1px 3px rgba(0,0,0,.06)", border: `1px solid ${C.border}` }}>
                        <LogoSvg />
                    </div>
                    {!effectiveCollapsed && (
                        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ display: "flex", alignItems: "center" }}>
                                <p style={{ color: C.text, fontWeight: 800, fontSize: 'calc(20px * var(--text-scale, 1))', letterSpacing: "-0.03em", marginRight: 4 }}>OnBoard</p>
                                <p style={{
                                    fontWeight: 800,
                                    fontSize: 'calc(20px * var(--text-scale, 1))',
                                    letterSpacing: "-0.03em",
                                    background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent"
                                }}>AI</p>
                            </div>
                            {isMobile && (
                                <button onClick={onCloseMobile} style={{ background: "transparent", border: "none", cursor: "pointer", color: C.textMid, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    <X size={20} />
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {!isMobile && (
                    <button onClick={onToggleCollapse} style={{
                        position: "absolute", right: -12, top: 36,
                        background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: "50%",
                        width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", color: C.textMid, boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                        transition: "all .15s", zIndex: 10
                    }} title={effectiveCollapsed ? "Mở rộng" : "Thu gọn"}>
                        {effectiveCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                    </button>
                )}

                {isNewHire && !effectiveCollapsed && (
                    <div style={{ marginTop: 32, padding: "0 4px" }}>
                        <h2 style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 700, color: C.text, lineHeight: 1.4 }}>
                            Chào bạn,<br />{user?.full_name} 👋
                        </h2>
                        <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, marginTop: 8, lineHeight: 1.5 }}>
                            Hôm nay là <strong>Ngày {daysUntilStart > 0 ? daysUntilStart : 1}</strong> trong hành trình của bạn tại công ty.
                        </p>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav style={{ flex: 1, padding: effectiveCollapsed ? "12px 8px" : "8px 12px", overflowY: "auto", display: "flex", flexDirection: "column", gap: isNewHire ? 4 : 0 }}>
                {isNewHire ? (
                    // New Hire minimal flat menu
                    allowed.map((item, idx) => {
                        const isActive = active === item.id;
                        const Icon = item.icon;
                        const badgeCount = item.id === "checklist" ? checklistRemaining : item.id === "preboarding" ? 1 : null;

                        return (
                            <div key={idx}>
                                {item.dividerBefore && !effectiveCollapsed && <div style={{ height: 1, background: C.border, margin: "16px 12px" }} />}
                                <button onClick={() => { onNav(item.id); if (isMobile) onCloseMobile(); }} title={effectiveCollapsed ? item.label : undefined} style={{
                                    width: "100%", display: "flex", alignItems: "center", gap: 12,
                                    padding: effectiveCollapsed ? "12px 0" : "10px 16px", borderRadius: 8, border: "none",
                                    cursor: "pointer", background: isActive ? "linear-gradient(to right, #F5F3FF, #ECFEFF)" : "transparent",
                                    color: isActive ? C.ai : C.textMid,
                                    fontWeight: isActive ? 600 : 500, fontSize: 'calc(15px * var(--text-scale, 1))', lineHeight: 1.5,
                                    transition: "all .15s", textAlign: "left",
                                    justifyContent: effectiveCollapsed ? "center" : "flex-start",
                                    position: "relative"
                                }} onMouseEnter={e => !isActive && (e.currentTarget.style.background = "rgba(99, 102, 241, 0.08)")} onMouseLeave={e => !isActive && (e.currentTarget.style.background = "transparent")}>

                                    {isActive && !effectiveCollapsed && <div style={{ position: "absolute", left: 0, top: 6, bottom: 6, width: 3, background: "#7C7CF7", borderRadius: "0 4px 4px 0" }} />}

                                    <Icon size={18} strokeWidth={2} style={{ flexShrink: 0, color: isActive ? "#7C7CF7" : C.textMid }} />
                                    {!effectiveCollapsed && <span style={{ flex: 1 }}>{item.label}</span>}

                                    {!effectiveCollapsed && badgeCount > 0 && (
                                        <span style={{
                                            background: isActive ? "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)" : C.border,
                                            color: isActive ? C.bgCard : C.textMid,
                                            fontSize: 'calc(11px * var(--text-scale, 1))', fontWeight: 700, padding: "2px 6px", borderRadius: 12, minWidth: 20, textAlign: "center"
                                        }}>
                                            {badgeCount}
                                        </span>
                                    )}
                                    {!effectiveCollapsed && item.id === "chat" && (
                                        <Sparkles size={14} className="text-violet-500" />
                                    )}
                                </button>
                            </div>
                        );
                    })
                ) : (
                    // Admin Grouped Menu
                    Object.entries(groupedMenu).map(([groupName, items], gIdx) => (
                        <div key={gIdx} style={{ display: "flex", flexDirection: "column", marginTop: gIdx > 0 ? 28 : 0 }}>
                            {!effectiveCollapsed && (
                                <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, fontWeight: 700, letterSpacing: "0.08em", padding: "0 16px 10px", textTransform: "uppercase" }}>
                                    {groupName}
                                </p>
                            )}
                            {items.map((item, idx) => {
                                const isActive = active === item.id;
                                const Icon = item.icon;
                                return (
                                    <button key={idx} onClick={() => { onNav(item.id); if (isMobile) onCloseMobile(); }} title={effectiveCollapsed ? item.label : undefined} style={{
                                        width: "100%", display: "flex", alignItems: "center", gap: 12,
                                        padding: effectiveCollapsed ? "10px 0" : "10px 16px", borderRadius: 8, border: "none",
                                        cursor: "pointer", background: isActive ? C.navyFaint : "transparent",
                                        color: isActive ? C.text : C.textMid,
                                        fontWeight: isActive ? 600 : 500, fontSize: 'calc(15px * var(--text-scale, 1))', lineHeight: 1.5,
                                        marginBottom: 4, transition: "all .12s", textAlign: "left",
                                        justifyContent: effectiveCollapsed ? "center" : "flex-start",
                                        position: "relative"
                                    }} onMouseEnter={e => !isActive && (e.currentTarget.style.background = "rgba(99, 102, 241, 0.08)")} onMouseLeave={e => !isActive && (e.currentTarget.style.background = "transparent")}>
                                        {isActive && !effectiveCollapsed && <div style={{ position: "absolute", left: 0, top: 4, bottom: 4, width: 3, background: "#7C7CF7", borderRadius: "0 4px 4px 0" }} />}
                                        <Icon size={18} strokeWidth={2} color={isActive ? "#7C7CF7" : C.textMid} style={{ flexShrink: 0 }} />
                                        {!effectiveCollapsed && <span style={{ color: isActive ? C.navy : "inherit" }}>{item.label}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    ))
                )}
            </nav>

            {/* Demo Mode minimal / footer */}
            {user?.vai_tro === "hr_admin" && (
                <div style={{ padding: effectiveCollapsed ? "0 8px 16px" : "0 16px 16px" }}>
                    {!effectiveCollapsed && <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: "#b45309", fontWeight: 700, letterSpacing: "0.08em", padding: "0 16px 10px", textTransform: "uppercase" }}>DEMO TOOL</p>}
                    <button onClick={() => onNav("mock_panel")} title={effectiveCollapsed ? "Bảng kiểm thử" : undefined} style={{
                        width: "100%", display: "flex", alignItems: "center", gap: 12,
                        padding: effectiveCollapsed ? "8px 0" : "8px 16px", borderRadius: 8,
                        border: `1px solid ${C.warnBorder}`, cursor: "pointer",
                        background: active === "mock_panel" ? C.warnBg : "transparent",
                        color: "#b45309", fontWeight: 600, fontSize: 'calc(14px * var(--text-scale, 1))',
                        transition: "all .12s", textAlign: "left",
                        justifyContent: effectiveCollapsed ? "center" : "flex-start"
                    }} onMouseEnter={e => active !== "mock_panel" && (e.currentTarget.style.background = "rgba(252, 211, 77, 0.1)")} onMouseLeave={e => active !== "mock_panel" && (e.currentTarget.style.background = "transparent")}>
                        <Gamepad2 size={18} strokeWidth={2} color="#b45309" style={{ flexShrink: 0 }} />
                        {!effectiveCollapsed && "Bảng kiểm thử"}
                    </button>
                </div>
            )}

            {/* Premium User Profile */}
            <div style={{ padding: effectiveCollapsed ? "12px 8px" : "12px 16px", borderTop: `1px solid ${C.border}`, background: "transparent", position: "relative" }}>
                {profileOpen && !effectiveCollapsed && (
                    <div style={{
                        position: "absolute", bottom: "calc(100% + 8px)", left: 12, right: 12,
                        background: C.bgCard, borderRadius: 10, padding: 6,
                        boxShadow: "0 10px 30px -10px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)",
                        animation: "fadeIn .15s ease", zIndex: 20
                    }}>
                        <button style={{ width: "100%", padding: "8px 10px", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: "pointer", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, borderRadius: 6, textAlign: "left" }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                            <Settings size={15} /> Cài đặt tài khoản
                        </button>
                        <button style={{ width: "100%", padding: "8px 10px", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: "pointer", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, borderRadius: 6, textAlign: "left" }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                            <Palette size={15} /> Giao diện
                        </button>
                        <div style={{ height: 1, background: C.borderLight, margin: "4px 0" }} />
                        <button onClick={onLogout} style={{ width: "100%", padding: "8px 10px", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: "pointer", fontSize: 'calc(13px * var(--text-scale, 1))', color: "#dc2626", fontWeight: 600, borderRadius: 6, textAlign: "left" }} onMouseEnter={e => e.currentTarget.style.background = C.dangerBg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                            <LogOut size={15} /> Đăng xuất
                        </button>
                    </div>
                )}

                <div
                    onClick={() => effectiveCollapsed ? onLogout() : setProfileOpen(!profileOpen)}
                    style={{
                        display: "flex", alignItems: "center", gap: 12,
                        padding: effectiveCollapsed ? "4px 0" : "6px",
                        borderRadius: 8, cursor: "pointer",
                        justifyContent: effectiveCollapsed ? "center" : "space-between",
                        transition: "background .15s",
                        margin: effectiveCollapsed ? 0 : "-6px"
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(0,0,0,0.03)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    title={effectiveCollapsed ? "Đăng xuất" : "Profile Settings"}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                        <Avatar name={user?.full_name} size={36} />
                        {!effectiveCollapsed && (
                            <div style={{ minWidth: 0 }}>
                                <p style={{ color: C.text, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", lineHeight: 1.2 }}>{user?.full_name || "NV Test"}</p>
                                <p style={{ color: C.textMid, fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 400, marginTop: 2 }}>{roleLabel[user?.vai_tro] || user?.vai_tro} · Engineering</p>
                            </div>
                        )}
                    </div>
                    {!effectiveCollapsed && <MoreVertical size={16} color={C.textLight} />}
                </div>
            </div>
        </aside>
    );
};