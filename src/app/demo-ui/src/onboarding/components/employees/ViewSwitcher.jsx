import { C } from "../../theme";
import React from "react";
import { List, Grid, Columns } from "lucide-react";

export const ViewSwitcher = ({ view, onViewChange }) => {
    return (
        <div style={{ display: "inline-flex", alignItems: "center", background: C.bg, padding: 4, borderRadius: 8, marginLeft: "auto", height: 40, boxSizing: "border-box" }}>
            <button
                onClick={() => onViewChange("table")}
                style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "none",
                    background: view === "table" ? C.bgCard : "transparent",
                    color: view === "table" ? C.text : C.textMid,
                    boxShadow: view === "table" ? "0 1px 2px rgba(0,0,0,0.05)" : "none",
                    cursor: "pointer", transition: "all 150ms ease", fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500
                }}
            >
                <List size={14} /> Table
            </button>
            <button
                onClick={() => onViewChange("card")}
                style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "none",
                    background: view === "card" ? C.bgCard : "transparent",
                    color: view === "card" ? C.text : C.textMid,
                    boxShadow: view === "card" ? "0 1px 2px rgba(0,0,0,0.05)" : "none",
                    cursor: "pointer", transition: "all 150ms ease", fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500
                }}
            >
                <Grid size={14} /> Card
            </button>
            <button
                onClick={() => onViewChange("kanban")}
                style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "none",
                    background: view === "kanban" ? C.bgCard : "transparent",
                    color: view === "kanban" ? C.text : C.textMid,
                    boxShadow: view === "kanban" ? "0 1px 2px rgba(0,0,0,0.05)" : "none",
                    cursor: "pointer", transition: "all 150ms ease", fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500
                }}
            >
                <Columns size={14} /> Kanban
            </button>
        </div>
    );
};
