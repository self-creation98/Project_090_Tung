import { C } from "../../theme";
import React, { useState, useRef, useEffect } from "react";
import { Bell, Plus, MoreHorizontal } from "lucide-react";
import { Spinner } from "../common";

export const EmployeeActions = ({ emp, doAction, actionLoading, toast, onShowDetail, variant = "icon" }) => {
    const [showMore, setShowMore] = useState(false);
    const moreRef = useRef(null);

    useEffect(() => {
        const handleClick = (e) => { if (moreRef.current && !moreRef.current.contains(e.target)) setShowMore(false); };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleAction = (e, action) => {
        e.stopPropagation();
        doAction(emp.id, action);
    };

    if (variant === "text") {
        return (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button title="Nhắc nhở" onClick={e => handleAction(e, "reminder")} disabled={actionLoading[`${emp.id}_reminder`]} style={{ display: "flex", alignItems: "center", gap: 4, background: "transparent", border: "none", borderRadius: 6, color: C.navy, cursor: "pointer", transition: "all 0.15s", padding: "6px 10px", fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 500 }} onMouseEnter={e => { e.currentTarget.style.background = C.navyFaint; }} onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                    {actionLoading[`${emp.id}_reminder`] ? <Spinner size={14} /> : <Bell size={14} />} Nhắc nhở
                </button>
                <button title="Giao việc" onClick={e => handleAction(e, "checkin")} disabled={actionLoading[`${emp.id}_checkin`]} style={{ display: "flex", alignItems: "center", gap: 4, background: "transparent", border: "none", borderRadius: 6, color: C.navy, cursor: "pointer", transition: "all 0.15s", padding: "6px 10px", fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 500 }} onMouseEnter={e => { e.currentTarget.style.background = C.navyFaint; }} onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                    {actionLoading[`${emp.id}_checkin`] ? <Spinner size={14} /> : <Plus size={14} />} Giao việc
                </button>
                <div ref={moreRef} style={{ position: "relative", marginLeft: "auto" }}>
                    <button onClick={(e) => { e.stopPropagation(); setShowMore(!showMore); }} style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", background: showMore ? C.bg : "transparent", border: "none", borderRadius: 6, color: showMore ? C.navy : C.textMid, cursor: "pointer", transition: "all 0.1s" }} onMouseEnter={e => { e.currentTarget.style.background = C.bg; e.currentTarget.style.color = C.navy; }} onMouseLeave={e => { if (!showMore) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.textMid; }}}>
                        <MoreHorizontal size={16} />
                    </button>
                    {showMore && (
                        <div style={{ position: "absolute", bottom: "100%", right: 0, marginBottom: 4, background: C.bgCard, border: "1px solid #E5E7EB", borderRadius: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", padding: 4, zIndex: 50, width: 160, textAlign: "left", animation: "fadeIn .15s ease" }}>
                            <div onClick={(e) => { e.stopPropagation(); onShowDetail(emp); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.text, cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Xem chi tiết</div>
                            <div onClick={(e) => { e.stopPropagation(); alert("Tính năng xem lịch đang phát triển"); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.text, cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Xem lịch onboarding</div>
                            <div onClick={(e) => { handleAction(e, "it"); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.text, cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Escalate IT</div>
                            <div onClick={(e) => { handleAction(e, "buddy"); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.text, cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Gán buddy</div>
                            <div style={{ height: 1, background: C.border, margin: "4px 0" }} />
                            <div onClick={(e) => { e.stopPropagation(); alert("Tính năng xóa đang phát triển"); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: "#EF4444", cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = "#FEF2F2"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Xóa nhân viên</div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 4, height: 32 }}>
            <button title="Nhắc nhở" onClick={e => handleAction(e, "reminder")} disabled={actionLoading[`${emp.id}_reminder`]} style={{ width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", background: "transparent", border: "none", borderRadius: 6, color: C.textMid, cursor: "pointer", transition: "all 0.1s" }} onMouseEnter={e => { e.currentTarget.style.background = C.bg; e.currentTarget.style.color = C.navy; }} onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.textMid; }}>
                {actionLoading[`${emp.id}_reminder`] ? <Spinner size={14} /> : <Bell size={16} />}
            </button>
            <button title="Giao việc" onClick={e => handleAction(e, "checkin")} disabled={actionLoading[`${emp.id}_checkin`]} style={{ width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", background: "transparent", border: "none", borderRadius: 6, color: C.textMid, cursor: "pointer", transition: "all 0.1s" }} onMouseEnter={e => { e.currentTarget.style.background = C.bg; e.currentTarget.style.color = C.navy; }} onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.textMid; }}>
                {actionLoading[`${emp.id}_checkin`] ? <Spinner size={14} /> : <Plus size={16} />}
            </button>
            <div ref={moreRef} style={{ position: "relative" }}>
                <button onClick={(e) => { e.stopPropagation(); setShowMore(!showMore); }} style={{ width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", background: showMore ? C.bg : "transparent", border: "none", borderRadius: 6, color: showMore ? C.navy : C.textMid, cursor: "pointer", transition: "all 0.1s" }} onMouseEnter={e => { e.currentTarget.style.background = C.bg; e.currentTarget.style.color = C.navy; }} onMouseLeave={e => { if (!showMore) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.textMid; }}}>
                    <MoreHorizontal size={16} />
                </button>
                {showMore && (
                    <div style={{ position: "absolute", top: "100%", right: 0, marginTop: 4, background: C.bgCard, border: "1px solid #E5E7EB", borderRadius: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", padding: 4, zIndex: 50, width: 160, textAlign: "left", animation: "fadeIn .15s ease" }}>
                        <div onClick={(e) => { e.stopPropagation(); onShowDetail(emp); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.text, cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Xem chi tiết</div>
                        <div onClick={(e) => { e.stopPropagation(); alert("Tính năng xem lịch đang phát triển"); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.text, cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Xem lịch onboarding</div>
                        <div onClick={(e) => { handleAction(e, "it"); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.text, cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Escalate IT</div>
                        <div onClick={(e) => { handleAction(e, "buddy"); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.text, cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Gán buddy</div>
                        <div style={{ height: 1, background: C.border, margin: "4px 0" }} />
                        <div onClick={(e) => { e.stopPropagation(); alert("Tính năng xóa đang phát triển"); setShowMore(false); }} style={{ padding: "8px 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: "#EF4444", cursor: "pointer", borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = "#FEF2F2"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>Xóa nhân viên</div>
                    </div>
                )}
            </div>
        </div>
    );
};
