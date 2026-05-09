import React, { useState, useEffect } from "react";
import { ChevronLeft, MoreHorizontal, Edit2 } from "lucide-react";
import { C } from "../theme";
import { apiClient } from "../apiClient";
import { EmployeeAvatar } from "../components/employees/EmployeeAvatar";
import { HealthPill } from "../components/employees/HealthPill";
import { StatusBadge } from "../components/employees/StatusBadge";
import { capitalize } from "../utils/formatters";

// Lazy load tabs for now, or just import them
import { TabOverview } from "../components/employees/detail/TabOverview";
import { TabTasks } from "../components/employees/detail/TabTasks";
import { TabTimeline } from "../components/employees/detail/TabTimeline";
import { TabDocs } from "../components/employees/detail/TabDocs";
import { TabHistory } from "../components/employees/detail/TabHistory";

const TABS = [
    { id: "overview", label: "Tổng quan" },
    { id: "tasks", label: "Tasks" },
    { id: "timeline", label: "Timeline" },
    { id: "docs", label: "Tài liệu" },
    { id: "history", label: "Lịch sử" }
];

export function EmployeeDetailPage({ employeeId, initialTab = "overview", onNav }) {
    const [emp, setEmp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(initialTab);

    useEffect(() => {
        // Handle external tab changes
        if (initialTab && TABS.some(t => t.id === initialTab)) {
            setActiveTab(initialTab);
        }
    }, [initialTab]);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        (async () => {
            const res = await apiClient.listEmployees();
            if (res.success && isMounted) {
                // Find employee by ID string comparison
                const found = res.data.find(e => String(e.id) === String(employeeId));
                setEmp(found);
            }
            if (isMounted) setLoading(false);
        })();
        return () => { isMounted = false; };
    }, [employeeId]);

    const handleTabChange = (tabId) => {
        setActiveTab(tabId);
        // Sync URL without reloading
        if (onNav) {
            onNav("employee_detail", `/employees/${employeeId}/${tabId}`, { id: employeeId, tab: tabId });
        }
    };

    if (loading) {
        return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", padding: 60, color: C.textMid }}>Đang tải thông tin nhân viên...</div>;
    }

    if (!emp) {
        return (
            <div style={{ padding: 40, textAlign: "center" }}>
                <h2 style={{ fontSize: 'calc(20px * var(--text-scale, 1))', color: C.text, marginBottom: 16 }}>Không tìm thấy nhân viên</h2>
                <button onClick={() => onNav("employees", "/")} style={{ padding: "8px 16px", background: C.navy, color: C.bgCard, border: "none", borderRadius: 6, cursor: "pointer" }}>Quay lại danh sách</button>
            </div>
        );
    }

    return (
        <div style={{ animation: "fadeIn .2s ease", paddingBottom: 60, display: "flex", flexDirection: "column", height: "100%", overflowY: "auto" }}>
            {/* Header (sticky) */}
            <div style={{ position: "sticky", top: -26, background: C.bg, zIndex: 10, paddingBottom: 16, borderBottom: "1px solid #E5E7EB", paddingTop: 0, margin: "0 -26px 20px -26px", paddingLeft: 26, paddingRight: 26 }}>
                
                {/* Breadcrumb & Back */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, paddingTop: 16 }}>
                    <button onClick={() => onNav("employees", "/")} style={{ display: "flex", alignItems: "center", gap: 4, background: "transparent", border: "none", color: C.textMid, cursor: "pointer", fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500, padding: 0 }} onMouseEnter={e => e.currentTarget.style.color = C.text} onMouseLeave={e => e.currentTarget.style.color = C.textMid}>
                        <ChevronLeft size={16} /> Quay lại
                    </button>
                    <span style={{ color: C.border }}>/</span>
                    <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid }}>Nhân viên</span>
                    <span style={{ color: C.border }}>/</span>
                    <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.text, fontWeight: 500 }}>{emp.full_name}</span>
                </div>

                {/* Profile Header Info */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 20 }}>
                    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
                        <EmployeeAvatar name={emp.full_name} health_score={emp.health_score} size={80} ringSize={92} padding={4} />
                        <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                                <h1 style={{ fontSize: 'calc(24px * var(--text-scale, 1))', fontWeight: 700, color: C.text, margin: 0 }}>{emp.full_name}</h1>
                                <StatusBadge status={emp.onboarding_status} />
                                <HealthPill health={emp.health_score} />
                            </div>
                            <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.textMid, display: "flex", alignItems: "center", gap: 8 }}>
                                <span style={{ fontWeight: 500, color: C.text }}>{capitalize(emp.role)}</span>
                                <span>·</span>
                                <span>{capitalize(emp.seniority)}</span>
                                <span>·</span>
                                <span>{capitalize(emp.department)}</span>
                            </div>
                            <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, marginTop: 8, display: "flex", gap: 16 }}>
                                <div>Manager: <span style={{ color: C.text, fontWeight: 500 }}>Nguyễn Văn Quản Lý</span></div>
                                <div>
                                    Buddy: {emp.buddy_name ? <span style={{ color: C.text, fontWeight: 500 }}>{emp.buddy_name}</span> : <button style={{ background: "transparent", border: "none", color: C.navy, fontWeight: 500, padding: 0, cursor: "pointer" }}>+ Gán Buddy</button>}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                        <button style={{ display: "flex", alignItems: "center", gap: 6, height: 36, padding: "0 14px", background: C.bgCard, border: "1px solid #D1D5DB", borderRadius: 6, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.text, cursor: "pointer", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                            <Edit2 size={14} /> Sửa
                        </button>
                        <button style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, background: C.bgCard, border: "1px solid #D1D5DB", borderRadius: 6, color: C.text, cursor: "pointer", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                            <MoreHorizontal size={16} />
                        </button>
                        <button style={{ display: "flex", alignItems: "center", gap: 6, height: 36, padding: "0 16px", background: C.navy, border: "none", borderRadius: 6, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.bgCard, cursor: "pointer", boxShadow: "0 1px 2px rgba(79,70,229,0.1)" }}>
                            Actions
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div style={{ display: "flex", gap: 24, marginTop: 24, borderBottom: "1px solid #E5E7EB" }}>
                    {TABS.map(tab => {
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)}
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    borderBottom: `2px solid ${active ? C.navy : "transparent"}`,
                                    padding: "0 4px 12px 4px",
                                    fontSize: 'calc(14px * var(--text-scale, 1))',
                                    fontWeight: active ? 600 : 500,
                                    color: active ? C.navy : C.textMid,
                                    cursor: "pointer",
                                    transition: "all 150ms ease",
                                    marginBottom: -1 // overlap border
                                }}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Tab Content Area */}
            <div style={{ flex: 1 }}>
                {activeTab === "overview" && <TabOverview emp={emp} />}
                {activeTab === "tasks" && <TabTasks emp={emp} />}
                {activeTab === "timeline" && <TabTimeline emp={emp} />}
                {activeTab === "docs" && <TabDocs emp={emp} />}
                {activeTab === "history" && <TabHistory emp={emp} />}
            </div>
        </div>
    );
}
