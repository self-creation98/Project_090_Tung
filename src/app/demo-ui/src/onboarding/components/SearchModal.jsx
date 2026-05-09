import { useEffect, useState, useRef } from "react";
import { Search, Sparkles, FileText, CornerDownLeft } from "lucide-react";
import { C } from "../theme";
import { Avatar } from "./common";

export const SearchModal = ({ isOpen, onClose }) => {
    const [query, setQuery] = useState("");
    const inputRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 50);
            setQuery("");
        }
    }, [isOpen]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && isOpen) {
                onClose();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const MOCK_RESULTS = {
        ai: [
            { id: "ai1", title: "Tạo lộ trình onboarding cho nhân viên Sales", type: "ai" },
            { id: "ai2", title: "Phân tích điểm nghẽn quy trình cấp laptop", type: "ai" }
        ],
        employees: [
            { id: "emp1", name: "Trần Văn A", dept: "Phòng Kinh Doanh", progress: "80%", type: "employee" },
            { id: "emp2", name: "Nguyễn Thị B", dept: "Phòng Kỹ Thuật", progress: "45%", type: "employee" }
        ],
        docs: [
            { id: "doc1", title: "Quy trình cấp phát thiết bị 2026", category: "IT Policy", type: "document" },
            { id: "doc2", title: "Sổ tay nhân viên mới", category: "HR", type: "document" }
        ]
    };

    return (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "10vh" }}>
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }} onClick={onClose} />
            <div style={{ position: "relative", width: 640, background: C.bgCard, borderRadius: 16, boxShadow: "0 20px 60px -10px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.05)", overflow: "hidden", animation: "fadeIn .15s ease-out" }}>
                <div style={{ display: "flex", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid #f1f5f9" }}>
                    <Search size={20} color={C.textLight} />
                    <input 
                        ref={inputRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm nhân viên, tài liệu hoặc hỏi AI..." 
                        style={{ flex: 1, border: "none", outline: "none", fontSize: 'calc(16px * var(--text-scale, 1))', padding: "0 14px", color: C.text, fontFamily: "inherit" }}
                    />
                    <kbd style={{ fontSize: 'calc(11px * var(--text-scale, 1))', background: C.borderLight, padding: "4px 8px", borderRadius: 4, color: C.textMid, fontWeight: 600, fontFamily: "inherit" }}>ESC</kbd>
                </div>

                <div style={{ maxHeight: 400, overflowY: "auto", padding: 12 }}>
                    {/* AI Suggestions */}
                    <div style={{ marginBottom: 16 }}>
                        <p style={{ fontSize: 'calc(11px * var(--text-scale, 1))', fontWeight: 700, color: C.textLight, textTransform: "uppercase", padding: "8px 12px", letterSpacing: 0.5 }}>✨ Gợi ý từ AI</p>
                        {MOCK_RESULTS.ai.map((item, idx) => (
                            <div key={idx} onClick={onClose} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 8, cursor: "pointer", color: "#334155" }} onMouseEnter={e => { e.currentTarget.style.background = "#F5F3FF"; e.currentTarget.style.color = "#7C7CF7" }} onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#334155" }}>
                                <Sparkles size={16} />
                                <span style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500 }}>{item.title}</span>
                            </div>
                        ))}
                    </div>

                    {/* Employees */}
                    <div style={{ marginBottom: 16 }}>
                        <p style={{ fontSize: 'calc(11px * var(--text-scale, 1))', fontWeight: 700, color: C.textLight, textTransform: "uppercase", padding: "8px 12px", letterSpacing: 0.5 }}>👤 Nhân viên</p>
                        {MOCK_RESULTS.employees.map((emp, idx) => (
                            <div key={idx} onClick={onClose} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", borderRadius: 8, cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                                <Avatar name={emp.name} size={28} />
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, color: C.text }}>{emp.name}</p>
                                    <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>{emp.dept} · Hoàn thành {emp.progress}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Documents */}
                    <div>
                        <p style={{ fontSize: 'calc(11px * var(--text-scale, 1))', fontWeight: 700, color: C.textLight, textTransform: "uppercase", padding: "8px 12px", letterSpacing: 0.5 }}>📄 Tài liệu</p>
                        {MOCK_RESULTS.docs.map((doc, idx) => (
                            <div key={idx} onClick={onClose} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 8, cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                                <div style={{ background: C.borderLight, padding: 6, borderRadius: 6 }}><FileText size={16} color={C.textMid} /></div>
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.text }}>{doc.title}</p>
                                    <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>{doc.category}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ padding: "12px 20px", background: C.bg, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}><kbd style={{ background: C.bgCard, padding: "2px 6px", borderRadius: 4, border: `1px solid ${C.border}`, fontFamily: "inherit" }}>↑</kbd> <kbd style={{ background: C.bgCard, padding: "2px 6px", borderRadius: 4, border: `1px solid ${C.border}`, fontFamily: "inherit" }}>↓</kbd> di chuyển</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}><kbd style={{ background: C.bgCard, padding: "2px 6px", borderRadius: 4, border: `1px solid ${C.border}`, display: "inline-flex", alignItems: "center", fontFamily: "inherit" }}><CornerDownLeft size={10} /></kbd> chọn</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
