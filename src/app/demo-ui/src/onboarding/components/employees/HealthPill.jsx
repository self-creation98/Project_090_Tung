import { C } from "../../theme";
import React from "react";
import { statusLabel } from "../../utils/role";

export const HealthPill = ({ health }) => {
    const config = {
        green: { bg: "#F0FDF4", text: "#15803D", dot: "#10B981" },
        yellow: { bg: "#FFFBEB", text: "#B45309", dot: "#F59E0B" },
        red: { bg: "#FEF2F2", text: "#B91C1C", dot: "#EF4444" }
    }[health] || { bg: C.bg, text: C.text, dot: C.textLight };
    return (
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: config.bg, padding: "4px 10px", borderRadius: 12 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: config.dot, flexShrink: 0 }} />
            <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 600, color: config.text }}>{statusLabel(health)}</span>
        </div>
    );
};
