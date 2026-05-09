import { useEffect, useState } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Badge, Btn, Card, InfoBox } from "../components/common";

export const RemindersPage = ({ toast }) => {
    const [running, setRunning] = useState(false);
    const [result, setResult] = useState(null);
    const [logs, setLogs] = useState([]);
    const [loadingLogs, setLoadingLogs] = useState(true);

    useEffect(() => {
        (async () => {
            setLoadingLogs(true);
            const res = await apiClient.req("GET", "/api/reminders/logs");
            if (res.success) setLogs(res.data || []);
            setLoadingLogs(false);
        })();
    }, []);

    const runReminders = async () => {
        setRunning(true);
        const res = await apiClient.runReminders();
        setRunning(false);
        if (res.success) {
            setResult(res.data);
            toast(`✅ Đã chạy reminders: ${res.data.reminders_sent} gửi — T1:${res.data.tier1_employee} T2:${res.data.tier2_manager} T3:${res.data.tier3_hr}`, "success");
            const logsRes = await apiClient.req("GET", "/api/reminders/logs");
            if (logsRes.success) setLogs(logsRes.data || []);
        } else {
            toast(res.error || "Lỗi khi chạy reminders", "error");
        }
    };

    const tierColor = t => ({ 1: "blue", 2: "yellow", 3: "red" })[t] || "gray";

    return (
        <div style={{ animation: "fadeIn .2s ease" }}>
            <div style={{ padding: "24px 0 18px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div><h2 style={{ fontSize: 'calc(22px * var(--text-scale, 1))', fontWeight: 800 }}>Hệ thống Nhắc nhở</h2><p style={{ color: C.textMid, fontSize: 'calc(13px * var(--text-scale, 1))', marginTop: 3 }}>3-tier escalation · Tự động theo overdue hours</p></div>
                <Btn onClick={runReminders} loading={running} icon="▶">Chạy reminder ngay</Btn>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 18 }}>{[{ tier: 1, label: "Tier 1 — Nhân viên", desc: "< 48h quá hạn", color: C.info }, { tier: 2, label: "Tier 2 — Manager", desc: "48–72h quá hạn", color: C.warn }, { tier: 3, label: "Tier 3 — HR + Đỏ", desc: "> 72h · health → đỏ", color: C.danger }].map(t => <Card key={t.tier} style={{ borderTop: `3px solid ${t.color}`, padding: "16px 18px" }}><p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 800, color: t.color }}>{t.label}</p><p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginTop: 3 }}>{t.desc}</p><p style={{ fontSize: 'calc(22px * var(--text-scale, 1))', fontWeight: 800, color: t.color, marginTop: 10 }}>{result ? [result.tier1_employee, result.tier2_manager, result.tier3_hr][t.tier - 1] : logs.filter(l => l.escalation_tier === t.tier).length}</p><p style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: C.textLight }}>{result ? "lần chạy vừa rồi" : "trong logs"}</p></Card>)}</div>

            {result && <InfoBox type="success"><strong>Kết quả lần chạy {result.date}:</strong> Tổng {result.reminders_sent} nhắc nhở gửi đi. Bỏ qua {result.skipped_already_reminded} (đã nhắc hôm nay). Tier 3 → health_score tự động chuyển đỏ + webhook <code style={{ fontFamily: "DM Mono, monospace", fontSize: 'calc(11px * var(--text-scale, 1))', background: C.navyGhost, padding: "1px 5px", borderRadius: 4 }}>employee.risk.detected</code> fired.</InfoBox>}
            <div style={{ height: 16 }} />

            <Card>
                <h3 style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 700, marginBottom: 14 }}>📋 Lịch sử nhắc nhở gần nhất</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                    {logs.map(log => <div key={log.id} style={{ display: "flex", gap: 12, padding: "11px 14px", background: C.navyFaint, borderRadius: 9, borderLeft: `3px solid ${({ 1: C.info, 2: C.warn, 3: C.danger })[log.escalation_tier]}` }}><div style={{ flexShrink: 0, width: 80 }}><Badge color={tierColor(log.escalation_tier)} size="xs">{`Tier ${log.escalation_tier}`}</Badge></div><div style={{ flex: 1 }}><p style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 700 }}>{log.employee_name} <span style={{ fontWeight: 400, color: C.textMid }}>— {log.checklist_item_title}</span></p><p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginTop: 2 }}>{log.message}</p><p style={{ fontSize: 'calc(11px * var(--text-scale, 1))', color: C.textLight, marginTop: 2 }}>Gửi tới: {log.sent_to} · {new Date(log.sent_at).toLocaleString("vi-VN")}</p></div></div>)}
                </div>
            </Card>
        </div>
    );
};