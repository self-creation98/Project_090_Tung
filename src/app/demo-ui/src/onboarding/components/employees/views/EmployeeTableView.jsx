import { C } from "../../../theme";
import React, { useState } from "react";
import { EmployeeAvatar } from "../EmployeeAvatar";
import { HealthPill } from "../HealthPill";
import { ProgressIndicator } from "../ProgressIndicator";
import { StatusBadge } from "../StatusBadge";
import { EmployeeActions } from "../EmployeeActions";
import { formatRelativeTime } from '../../../utils/formatRelativeTime';
import { capitalize } from '../../../utils/formatters';

const EmployeeRow = ({ emp, isHR, onShowDetail, onOpenFull, doAction, actionLoading, toast }) => {
    const [hover, setHover] = useState(false);

    let borderLeft = "3px solid transparent";
    let bg = hover ? "#FAFAFA" : C.bgCard;
    if (emp.health_score === "yellow") borderLeft = "3px solid #F59E0B";
    else if (emp.health_score === "red") {
        borderLeft = "3px solid #EF4444";
        if (!hover) bg = "rgba(239, 68, 68, 0.02)";
    }

    return (
        <tr 
            onClick={() => onShowDetail(emp)}
            onMouseEnter={() => setHover(true)} 
            onMouseLeave={() => setHover(false)}
            style={{ 
                borderBottom: `1px solid #E5E7EB`, 
                background: bg, 
                cursor: "pointer", 
                transition: "background 100ms ease",
                borderLeft: borderLeft,
                height: 64
            }}
        >
            <td style={{ padding: "12px 0 12px 20px", verticalAlign: "middle", width: 64 }}>
                <div onClick={(e) => { e.stopPropagation(); onOpenFull(emp.id); }} style={{ display: "inline-block", cursor: "pointer", transition: "transform 150ms ease" }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                    <EmployeeAvatar name={emp.full_name} health_score={emp.health_score} size={36} ringSize={44} padding={2} />
                </div>
            </td>
            <td style={{ padding: "12px 20px 12px 10px", verticalAlign: "middle" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <span onClick={(e) => { e.stopPropagation(); onOpenFull(emp.id); }} style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, color: C.text, cursor: "pointer", transition: "color 150ms ease" }} onMouseEnter={e => e.currentTarget.style.color = C.navy} onMouseLeave={e => e.currentTarget.style.color = C.text}>{emp.full_name}</span>
                    <span style={{ color: C.textLight }}>·</span>
                    <span style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.text }}>{capitalize(emp.role)}</span>
                </div>
                <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                    <span>{capitalize(emp.department)}</span>
                    <span>·</span>
                    <span>{capitalize(emp.seniority)}</span>
                    <span>·</span>
                    <span title={emp.start_date}>{formatRelativeTime(emp.start_date)}</span>
                    {emp.buddy_name && (
                        <>
                            <span>·</span>
                            <span>Buddy: <span style={{ color: C.text }}>{emp.buddy_name}</span></span>
                        </>
                    )}
                </div>
            </td>
            <td style={{ padding: "12px 20px", verticalAlign: "middle" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 105 }}>
                        <StatusBadge status={emp.onboarding_status} />
                    </div>
                    <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>Ngày {Math.round((emp.completion_percentage || 0) * 30 / 100)}/30</span>
                </div>
                <div style={{ paddingRight: 40 }}>
                    <ProgressIndicator percentage={emp.completion_percentage} height={6} />
                </div>
            </td>
            <td style={{ padding: "12px 20px", verticalAlign: "middle" }}>
                <HealthPill health={emp.health_score} />
            </td>
            <td style={{ padding: "12px 20px", verticalAlign: "middle", textAlign: "right", width: 100 }}>
                {hover ? (
                    <EmployeeActions emp={emp} doAction={doAction} actionLoading={actionLoading} toast={toast} onShowDetail={onShowDetail} variant="icon" />
                ) : (
                    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 4, height: 32 }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.border} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </div>
                )}
            </td>
        </tr>
    );
};

export function EmployeeTableView({ employees, isHR, onShowDetail, onOpenFull, doAction, actionLoading, toast, sortHealth, setSortHealth }) {
    return (
        <div className="table-responsive">
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 'calc(13px * var(--text-scale, 1))', minWidth: 800 }}>
                <thead>
                    <tr style={{ background: C.bg, borderBottom: `1px solid #E5E7EB` }}>
                        <th style={{ width: 64 }}></th>
                        {["NHÂN VIÊN", "TIẾN ĐỘ ONBOARDING", "SỨC KHỎE ⇅", ""].map((h, idx) => (
                            <th 
                                key={h + idx} 
                                onClick={() => { if (h === "SỨC KHỎE ⇅") setSortHealth(p => p === "desc" ? "asc" : p === "asc" ? "" : "desc"); }} 
                                style={{ 
                                    padding: "12px 20px", 
                                    textAlign: "left", 
                                    color: C.textMid, 
                                    fontWeight: 600, 
                                    fontSize: 'calc(11px * var(--text-scale, 1))', 
                                    letterSpacing: "0.05em", 
                                    textTransform: "uppercase", 
                                    whiteSpace: "nowrap", 
                                    cursor: h === "SỨC KHỎE ⇅" ? "pointer" : "default" 
                                }} 
                                onMouseEnter={e => { if (h === "SỨC KHỎE ⇅") e.currentTarget.style.color = C.text; }} 
                                onMouseLeave={e => { if (h === "SỨC KHỎE ⇅") e.currentTarget.style.color = C.textMid; }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-start" }}>
                                    {h.replace(" ⇅", "")}
                                    {h === "SỨC KHỎE ⇅" && <span style={{ fontSize: 'calc(14px * var(--text-scale, 1))' }}>{sortHealth === "desc" ? "↓" : sortHealth === "asc" ? "↑" : "↕"}</span>}
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {employees.map((emp) => (
                        <EmployeeRow key={emp.id} emp={emp} isHR={isHR} onShowDetail={onShowDetail} onOpenFull={onOpenFull} doAction={doAction} actionLoading={actionLoading} toast={toast} />
                    ))}
                </tbody>
            </table>
        </div>
    );
};
