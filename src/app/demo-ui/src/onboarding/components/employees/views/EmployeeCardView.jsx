import { C } from "../../../theme";
import React, { useState } from "react";
import { EmployeeAvatar } from "../EmployeeAvatar";
import { HealthPill } from "../HealthPill";
import { ProgressIndicator } from "../ProgressIndicator";
import { StatusBadge } from "../StatusBadge";
import { EmployeeActions } from "../EmployeeActions";
import { formatRelativeTime } from "../../../utils/formatRelativeTime";
import { capitalize } from "../../../utils/formatters";
import { Calendar, User } from "lucide-react";

const EmployeeCard = ({ emp, isHR, onShowDetail, onOpenFull, doAction, actionLoading, toast }) => {
    const [hover, setHover] = useState(false);

    let borderTopColor = "transparent";
    let bg = C.bgCard;
    if (emp.health_score === "yellow") borderTopColor = "#F59E0B";
    else if (emp.health_score === "red") {
        borderTopColor = "#EF4444";
        bg = hover ? "rgba(239, 68, 68, 0.05)" : "rgba(239, 68, 68, 0.03)";
    }

    return (
        <div
            onClick={() => onShowDetail(emp)}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
                background: bg,
                border: "1px solid #E5E7EB",
                borderTop: `3px solid ${borderTopColor !== "transparent" ? borderTopColor : C.border}`,
                borderRadius: 12,
                padding: 20,
                cursor: "pointer",
                boxShadow: hover ? "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)" : "none",
                transform: hover ? "translateY(-2px)" : "none",
                transition: "all 200ms ease",
                borderColor: hover && borderTopColor === "transparent" ? "#A5B4FC" : C.border
            }}
        >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div onClick={(e) => { e.stopPropagation(); onOpenFull(emp.id); }} style={{ display: "inline-block", cursor: "pointer", transition: "transform 150ms ease" }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                    <EmployeeAvatar name={emp.full_name} health_score={emp.health_score} size={40} ringSize={48} padding={2} />
                </div>
                <HealthPill health={emp.health_score} />
            </div>
            
            <div style={{ marginTop: 12 }}>
                <h3 onClick={(e) => { e.stopPropagation(); onOpenFull(emp.id); }} style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, color: C.text, margin: 0, cursor: "pointer", transition: "color 150ms ease" }} onMouseEnter={e => e.currentTarget.style.color = C.navy} onMouseLeave={e => e.currentTarget.style.color = C.text}>{emp.full_name}</h3>
                <p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, marginTop: 4, margin: 0 }}>{capitalize(emp.role)} · {capitalize(emp.department)}</p>
            </div>

            <div style={{ marginTop: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <StatusBadge status={emp.onboarding_status} />
                    <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>Ngày {Math.round((emp.completion_percentage || 0) * 30 / 100)}/30</span>
                </div>
                <ProgressIndicator percentage={emp.completion_percentage} height={8} />
            </div>

            <div style={{ borderTop: "1px solid #F3F4F6", margin: "16px 0" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Calendar size={14} color={C.textLight} />
                    <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid }} title={emp.start_date}>{formatRelativeTime(emp.start_date)}</span>
                </div>
                {emp.buddy_name && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <User size={14} color={C.textLight} />
                        <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid }}>
                            Buddy: <span style={{ color: C.text }}>{emp.buddy_name}</span>
                        </span>
                    </div>
                )}
            </div>

            {isHR && (
                <div style={{ marginTop: 16 }} onClick={e => e.stopPropagation()}>
                    <EmployeeActions emp={emp} doAction={doAction} actionLoading={actionLoading} toast={toast} onShowDetail={onShowDetail} variant="text" />
                </div>
            )}
        </div>
    );
};

export function EmployeeCardView({ employees, isHR, onShowDetail, onOpenFull, doAction, actionLoading, toast }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" style={{ padding: 20 }}>
            {employees.map((emp) => (
                <EmployeeCard key={emp.id} emp={emp} isHR={isHR} onShowDetail={onShowDetail} onOpenFull={onOpenFull} doAction={doAction} actionLoading={actionLoading} toast={toast} />
            ))}
        </div>
    );
};
