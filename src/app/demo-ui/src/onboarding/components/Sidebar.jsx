import { useState } from "react";
import { Avatar } from "./common";
import { LayoutDashboard, Users, ClipboardList, BookOpen, Activity, Lightbulb, Bell, MoreVertical, LogOut, Settings, Palette, ChevronLeft, ChevronRight, Gamepad2, Sparkles, MessageSquare } from "lucide-react";

const MENU = [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard", roles: ["hr_admin", "quan_ly"], group: "QUẢN LÝ" },
    { id: "employees", icon: Users, label: "Nhân viên", roles: ["hr_admin"], group: "QUẢN LÝ" },
    { id: "team", icon: Users, label: "Đội nhóm của tôi", roles: ["quan_ly"], group: "QUẢN LÝ" },
    { id: "preboarding_admin", icon: ClipboardList, label: "Preboarding", roles: ["hr_admin"], group: "QUẢN LÝ" },
    
    { id: "knowledge", icon: BookOpen, label: "Knowledge Base", roles: ["hr_admin"], group: "KIẾN THỨC & AI" },
    { id: "bottleneck", icon: Activity, label: "Phân tích nghẽn", roles: ["hr_admin"], group: "KIẾN THỨC & AI" },
    { id: "content_gaps", icon: Lightbulb, label: "Content Gaps", roles: ["hr_admin"], group: "KIẾN THỨC & AI" },
    
    { id: "reminders", icon: Bell, label: "Nhắc nhở", roles: ["hr_admin"], group: "THÔNG BÁO" },
    
    { id: "welcome", icon: LayoutDashboard, label: "Trang chủ", roles: ["nhan_vien_moi"] },
    { id: "checklist", icon: ClipboardList, label: "Checklist của tôi", roles: ["nhan_vien_moi", "quan_ly"] },
    { id: "preboarding", icon: ClipboardList, label: "Hồ sơ giấy tờ", roles: ["nhan_vien_moi"] },
    { id: "chat", icon: MessageSquare, label: "Hỏi đáp AI", roles: ["nhan_vien_moi", "it_admin"], dividerBefore: true },
];

const LogoSvg = () => (
    <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="brandGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7C7CF7" />
                <stop offset="1" stopColor="#7EE8E8" />
            </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" fill="url(#brandGrad)" />
        <path d="M11 12H15C16.6569 12 18 13.3431 18 15V17C18 18.6569 16.6569 20 15 20H11V12Z" fill="white" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M21 12V20" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="21" cy="22.5" r="1.5" fill="white" />
    </svg>
);

export const Sidebar = ({ active, onNav, user, onLogout, checklistProgress, collapsed, onToggleCollapse }) => {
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
    
    const sidebarWidth = collapsed ? 68 : 256;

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
            background: isNewHire ? "#FAFBFF" : "#FAFBFC",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
            position: "sticky",
            top: 0,
            height: "100vh",
            borderRight: "1px solid #e2e8f0",
            transition: "width .2s ease",
            overflow: "hidden",
            zIndex: 100
        }}>
            {/* Header / Logo */}
            <div style={{ padding: collapsed ? "20px 14px 14px" : "32px 20px 20px", position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: collapsed ? "center" : "flex-start" }}>
                    <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: 8, background: "white", boxShadow: "0 1px 3px rgba(0,0,0,.06)", border: "1px solid #e2e8f0" }}>
                        <LogoSvg />
                    </div>
                    {!collapsed && (
                        <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                            <p style={{ color: "#1e293b", fontWeight: 800, fontSize: 20, letterSpacing: "-0.03em", marginRight: 4 }}>OnBoard</p>
                            <p style={{ 
                                fontWeight: 800, 
                                fontSize: 20, 
                                letterSpacing: "-0.03em",
                                background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent"
                            }}>AI</p>
                        </div>
                    )}
                </div>

                <button onClick={onToggleCollapse} style={{
                    position: "absolute", right: collapsed ? "auto" : 12, left: collapsed ? "50%" : "auto", 
                    top: collapsed ? 60 : 26, transform: collapsed ? "translateX(-50%)" : "none",
                    background: "white", border: "1px solid #e2e8f0", borderRadius: "50%",
                    width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", color: "#64748b", boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                    transition: "all .15s", zIndex: 10
                }} title={collapsed ? "Mở rộng" : "Thu gọn"}>
                    {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>

                {isNewHire && !collapsed && (
                    <div style={{ marginTop: 32, padding: "0 4px" }}>
                        <h2 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", lineHeight: 1.4 }}>
                            Chào bạn,<br/>{user?.full_name} 👋
                        </h2>
                        <p style={{ fontSize: 13, color: "#64748b", marginTop: 8, lineHeight: 1.5 }}>
                            Hôm nay là <strong>Ngày {daysUntilStart > 0 ? daysUntilStart : 1}</strong> trong hành trình của bạn tại công ty.
                        </p>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav style={{ flex: 1, padding: collapsed ? "12px 8px" : "8px 12px", overflowY: "auto", display: "flex", flexDirection: "column", gap: isNewHire ? 4 : 0 }}>
                {isNewHire ? (
                    // New Hire minimal flat menu
                    allowed.map((item, idx) => {
                        const isActive = active === item.id;
                        const Icon = item.icon;
                        const badgeCount = item.id === "checklist" ? checklistRemaining : item.id === "preboarding" ? 1 : null;
                        
                        return (
                            <div key={idx}>
                                {item.dividerBefore && !collapsed && <div style={{ height: 1, background: "#e2e8f0", margin: "16px 12px" }} />}
                                <button onClick={() => onNav(item.id)} title={collapsed ? item.label : undefined} style={{
                                    width: "100%", display: "flex", alignItems: "center", gap: 12,
                                    padding: collapsed ? "12px 0" : "10px 16px", borderRadius: 8, border: "none",
                                    cursor: "pointer", background: isActive ? "linear-gradient(to right, #F5F3FF, #ECFEFF)" : "transparent",
                                    color: isActive ? "#6d28d9" : "#475569",
                                    fontWeight: isActive ? 600 : 500, fontSize: 15, lineHeight: 1.5,
                                    transition: "all .15s", textAlign: "left",
                                    justifyContent: collapsed ? "center" : "flex-start",
                                    position: "relative"
                                }} onMouseEnter={e => !isActive && (e.currentTarget.style.background = "rgba(99, 102, 241, 0.08)")} onMouseLeave={e => !isActive && (e.currentTarget.style.background = "transparent")}>
                                    
                                    {isActive && !collapsed && <div style={{ position: "absolute", left: 0, top: 6, bottom: 6, width: 3, background: "#7C7CF7", borderRadius: "0 4px 4px 0" }} />}
                                    
                                    <Icon size={18} strokeWidth={2} style={{ flexShrink: 0, color: isActive ? "#7C7CF7" : "#64748b" }} />
                                    {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
                                    
                                    {!collapsed && badgeCount > 0 && (
                                        <span style={{ 
                                            background: isActive ? "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)" : "#e2e8f0", 
                                            color: isActive ? "white" : "#475569", 
                                            fontSize: 11, fontWeight: 700, padding: "2px 6px", borderRadius: 12, minWidth: 20, textAlign: "center"
                                        }}>
                                            {badgeCount}
                                        </span>
                                    )}
                                    {!collapsed && item.id === "chat" && (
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
                            {!collapsed && (
                                <p style={{ fontSize: 12, color: "#64748b", fontWeight: 700, letterSpacing: "0.08em", padding: "0 16px 10px", textTransform: "uppercase" }}>
                                    {groupName}
                                </p>
                            )}
                            {items.map((item, idx) => {
                                const isActive = active === item.id;
                                const Icon = item.icon;
                                return (
                                    <button key={idx} onClick={() => onNav(item.id)} title={collapsed ? item.label : undefined} style={{
                                        width: "100%", display: "flex", alignItems: "center", gap: 12,
                                        padding: collapsed ? "10px 0" : "10px 16px", borderRadius: 8, border: "none",
                                        cursor: "pointer", background: isActive ? "#F0F4FF" : "transparent",
                                        color: isActive ? "#1e293b" : "#475569",
                                        fontWeight: isActive ? 600 : 500, fontSize: 15, lineHeight: 1.5,
                                        marginBottom: 4, transition: "all .12s", textAlign: "left",
                                        justifyContent: collapsed ? "center" : "flex-start",
                                        position: "relative"
                                    }} onMouseEnter={e => !isActive && (e.currentTarget.style.background = "rgba(99, 102, 241, 0.08)")} onMouseLeave={e => !isActive && (e.currentTarget.style.background = "transparent")}>
                                        {isActive && !collapsed && <div style={{ position: "absolute", left: 0, top: 4, bottom: 4, width: 3, background: "#7C7CF7", borderRadius: "0 4px 4px 0" }} />}
                                        <Icon size={18} strokeWidth={2} color={isActive ? "#7C7CF7" : "#64748b"} style={{ flexShrink: 0 }} />
                                        {!collapsed && <span style={{ color: isActive ? "#7C7CF7" : "inherit" }}>{item.label}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    ))
                )}
            </nav>

            {/* Demo Mode minimal / footer */}
            {user?.vai_tro === "hr_admin" && (
                <div style={{ padding: collapsed ? "0 8px 16px" : "0 16px 16px" }}>
                    {!collapsed && <p style={{ fontSize: 12, color: "#b45309", fontWeight: 700, letterSpacing: "0.08em", padding: "0 16px 10px", textTransform: "uppercase" }}>DEMO TOOL</p>}
                    <button onClick={() => onNav("mock_panel")} title={collapsed ? "Mock Panel" : undefined} style={{
                        width: "100%", display: "flex", alignItems: "center", gap: 12,
                        padding: collapsed ? "8px 0" : "8px 16px", borderRadius: 8,
                        border: "1px solid #FCD34D", cursor: "pointer",
                        background: active === "mock_panel" ? "#fffbeb" : "transparent",
                        color: "#b45309", fontWeight: 600, fontSize: 14,
                        transition: "all .12s", textAlign: "left",
                        justifyContent: collapsed ? "center" : "flex-start"
                    }} onMouseEnter={e => active !== "mock_panel" && (e.currentTarget.style.background = "rgba(252, 211, 77, 0.1)")} onMouseLeave={e => active !== "mock_panel" && (e.currentTarget.style.background = "transparent")}>
                        <Gamepad2 size={18} strokeWidth={2} color="#b45309" style={{ flexShrink: 0 }} />
                        {!collapsed && "Mock Panel"}
                    </button>
                </div>
            )}

            {/* Premium User Profile */}
            <div style={{ padding: collapsed ? "12px 8px" : "12px 16px", borderTop: "1px solid rgba(0,0,0,0.06)", background: isNewHire ? "#FAFBFF" : "white", position: "relative" }}>
                {profileOpen && !collapsed && (
                    <div style={{
                        position: "absolute", bottom: "calc(100% + 8px)", left: 12, right: 12,
                        background: "white", borderRadius: 10, padding: 6,
                        boxShadow: "0 10px 30px -10px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)",
                        animation: "fadeIn .15s ease", zIndex: 20
                    }}>
                        <button style={{ width: "100%", padding: "8px 10px", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: "pointer", fontSize: 13, color: "#475569", borderRadius: 6, textAlign: "left" }} onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                            <Settings size={15} /> Cài đặt tài khoản
                        </button>
                        <button style={{ width: "100%", padding: "8px 10px", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: "pointer", fontSize: 13, color: "#475569", borderRadius: 6, textAlign: "left" }} onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                            <Palette size={15} /> Giao diện
                        </button>
                        <div style={{ height: 1, background: "#f1f5f9", margin: "4px 0" }} />
                        <button onClick={onLogout} style={{ width: "100%", padding: "8px 10px", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: "pointer", fontSize: 13, color: "#dc2626", fontWeight: 600, borderRadius: 6, textAlign: "left" }} onMouseEnter={e => e.currentTarget.style.background = "#fef2f2"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                            <LogOut size={15} /> Đăng xuất
                        </button>
                    </div>
                )}
                
                <div 
                    onClick={() => collapsed ? onLogout() : setProfileOpen(!profileOpen)}
                    style={{ 
                        display: "flex", alignItems: "center", gap: 12, 
                        padding: collapsed ? "4px 0" : "6px", 
                        borderRadius: 8, cursor: "pointer", 
                        justifyContent: collapsed ? "center" : "space-between",
                        transition: "background .15s",
                        margin: collapsed ? 0 : "-6px"
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(0,0,0,0.03)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    title={collapsed ? "Đăng xuất" : "Profile Settings"}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                        <Avatar name={user?.full_name} size={36} />
                        {!collapsed && (
                            <div style={{ minWidth: 0 }}>
                                <p style={{ color: "#1e293b", fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", lineHeight: 1.2 }}>{user?.full_name || "NV Test"}</p>
                                <p style={{ color: "#64748b", fontSize: 12, fontWeight: 400, marginTop: 2 }}>{roleLabel[user?.vai_tro] || user?.vai_tro} · Engineering</p>
                            </div>
                        )}
                    </div>
                    {!collapsed && <MoreVertical size={16} color="#94a3b8" />}
                </div>
            </div>
        </aside>
    );
};