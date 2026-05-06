import React from "react";
import { Avatar } from "../common";

export const EmployeeAvatar = ({ name, health_score, size = 36, ringSize = 44, padding = 2 }) => {
    const ringColor = health_score === "green" ? "#10B981" : health_score === "yellow" ? "#F59E0B" : health_score === "red" ? "#EF4444" : "transparent";
    return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: ringSize, height: ringSize, borderRadius: "50%", border: `2px solid ${ringColor}`, padding: padding, boxSizing: "border-box", flexShrink: 0 }}>
            <div style={{pointerEvents: "none"}}><Avatar name={name} size={size} /></div>
        </div>
    );
};
