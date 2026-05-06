import React from "react";

export const ProgressIndicator = ({ percentage, height = 6, compact = false }) => {
    const p = percentage || 0;
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ flex: 1, height: height, background: "#F3F4F6", borderRadius: height / 2 }}>
                <div style={{ width: `${p}%`, height: "100%", background: "linear-gradient(to right, #6366F1, #8B5CF6)", borderRadius: height / 2, transition: "width .4s" }} />
            </div>
            {!compact && <span style={{ fontSize: 12, color: "#4F46E5", fontWeight: 600, width: 32, textAlign: "right", flexShrink: 0 }}>{p}%</span>}
            {compact && <span style={{ fontSize: 11, color: "#4F46E5", fontWeight: 600, width: 28, textAlign: "right", flexShrink: 0 }}>{p}%</span>}
        </div>
    );
};
