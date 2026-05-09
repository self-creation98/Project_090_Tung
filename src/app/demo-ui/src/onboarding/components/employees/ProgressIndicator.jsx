import { C } from "../../theme";
import React from "react";

export const ProgressIndicator = ({ percentage, height = 6, compact = false }) => {
    const p = percentage || 0;
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ flex: 1, height: height, background: C.bg, borderRadius: height / 2 }}>
                <div style={{ width: `${p}%`, height: "100%", background: "linear-gradient(to right, #6366F1, #8B5CF6)", borderRadius: height / 2, transition: "width .4s" }} />
            </div>
            {!compact && <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.navy, fontWeight: 600, width: 32, textAlign: "right", flexShrink: 0 }}>{p}%</span>}
            {compact && <span style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: C.navy, fontWeight: 600, width: 28, textAlign: "right", flexShrink: 0 }}>{p}%</span>}
        </div>
    );
};
