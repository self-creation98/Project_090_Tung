import React, { useState } from "react";
import { EmployeeAvatar } from "../EmployeeAvatar";
import { ProgressIndicator } from "../ProgressIndicator";
import { formatRelativeTimeCompact } from "../../../utils/formatRelativeTime";
import { capitalize } from "../../../utils/formatters";

const KanbanCard = ({ emp, onShowDetail, onOpenFull }) => {
    const [hover, setHover] = useState(false);

    let borderLeftColor = "transparent";
    let bg = "white";
    if (emp.health_score === "yellow") borderLeftColor = "#F59E0B";
    else if (emp.health_score === "red") {
        borderLeftColor = "#EF4444";
        bg = hover ? "rgba(239, 68, 68, 0.05)" : "rgba(239, 68, 68, 0.03)";
    }

    const healthDot = emp.health_score === "green" ? "#10B981" : emp.health_score === "yellow" ? "#F59E0B" : emp.health_score === "red" ? "#EF4444" : "#9CA3AF";
    const healthText = emp.health_score === "green" ? "Tốt" : emp.health_score === "yellow" ? "Chú ý" : emp.health_score === "red" ? "Nguy cơ" : "Chưa rõ";

    return (
        <div
            onClick={() => onShowDetail(emp)}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
                background: bg,
                border: "1px solid #E5E7EB",
                borderLeft: `2px solid ${borderLeftColor !== "transparent" ? borderLeftColor : "#E5E7EB"}`,
                borderRadius: 8,
                padding: 12,
                cursor: "pointer",
                boxShadow: hover ? "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)" : "none",
                borderColor: hover && borderLeftColor === "transparent" ? "#A5B4FC" : "#E5E7EB",
                transition: "all 150ms ease"
            }}
        >
            <div style={{ display: "flex", gap: 10 }}>
                <div onClick={(e) => { e.stopPropagation(); onOpenFull(emp.id); }} style={{ display: "inline-block", cursor: "pointer", transition: "transform 150ms ease" }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                    <EmployeeAvatar name={emp.full_name} health_score={emp.health_score} size={28} ringSize={32} padding={1} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div onClick={(e) => { e.stopPropagation(); onOpenFull(emp.id); }} style={{ fontSize: 13, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", cursor: "pointer", transition: "color 150ms ease" }} onMouseEnter={e => e.currentTarget.style.color = "#4F46E5"} onMouseLeave={e => e.currentTarget.style.color = "#111827"}>{emp.full_name}</div>
                    <div style={{ fontSize: 11, color: "#6B7280", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{capitalize(emp.role)}</div>
                </div>
            </div>

            <div style={{ marginTop: 10 }}>
                <ProgressIndicator percentage={emp.completion_percentage} height={4} compact={true} />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, fontSize: 11, color: "#6B7280" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: healthDot }} />
                <span>{healthText}</span>
                <span>·</span>
                <span>{formatRelativeTimeCompact(emp.start_date)}</span>
            </div>
        </div>
    );
};

const KanbanColumn = ({ title, status, count, dotColor, bgColor, employees, onShowDetail, onOpenFull }) => {
    return (
        <div style={{ flex: 1, minWidth: 320, display: "flex", flexDirection: "column" }}>
            <div style={{ background: bgColor, padding: "12px 16px", borderRadius: "8px 8px 0 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: dotColor }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{title}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, background: "white", padding: "2px 8px", borderRadius: 10, color: "#4B5563" }}>
                    {count}
                </div>
            </div>
            
            <div style={{ background: "#F9FAFB", padding: 12, borderRadius: "0 0 8px 8px", border: "1px solid #F3F4F6", borderTop: "none", minHeight: 400, display: "flex", flexDirection: "column", gap: 8 }}>
                {employees.length === 0 ? (
                    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "#9CA3AF" }}>
                        Không có nhân viên
                    </div>
                ) : (
                    employees.map(emp => (
                        <KanbanCard key={emp.id} emp={emp} onShowDetail={onShowDetail} onOpenFull={onOpenFull} />
                    ))
                )}
            </div>
        </div>
    );
};

export function EmployeeKanbanView({ employees, onShowDetail, onOpenFull }) {
    const preBoarding = employees.filter(e => e.onboarding_status === "pre_boarding");
    const inProgress = employees.filter(e => e.onboarding_status === "in_progress");
    const completed = employees.filter(e => e.onboarding_status === "completed");

    return (
        <div style={{ overflowX: "auto", padding: "20px" }}>
            <div style={{ display: "flex", gap: 16, minWidth: "min-content" }}>
                <KanbanColumn 
                    title="Pre-boarding" 
                    status="pre_boarding" 
                    count={preBoarding.length} 
                    dotColor="#F59E0B" 
                    bgColor="#FEF3C7" 
                    employees={preBoarding} 
                    onShowDetail={onShowDetail} 
                    onOpenFull={onOpenFull}
                />
                <KanbanColumn 
                    title="Đang onboard" 
                    status="in_progress" 
                    count={inProgress.length} 
                    dotColor="#6366F1" 
                    bgColor="#EEF2FF" 
                    employees={inProgress} 
                    onShowDetail={onShowDetail} 
                    onOpenFull={onOpenFull}
                />
                <KanbanColumn 
                    title="Hoàn thành" 
                    status="completed" 
                    count={completed.length} 
                    dotColor="#10B981" 
                    bgColor="#D1FAE5" 
                    employees={completed} 
                    onShowDetail={onShowDetail} 
                    onOpenFull={onOpenFull}
                />
            </div>
        </div>
    );
};
