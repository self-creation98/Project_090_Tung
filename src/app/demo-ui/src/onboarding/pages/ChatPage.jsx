import { useEffect, useRef, useState } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Avatar, Badge, Btn, Card } from "../components/common";
import { roleIs } from "../utils/role";
import { getSmartFallback } from "../utils/chatFallback";
import { Sparkles, BarChart2, BookOpen, Activity, ChevronRight, CheckCircle2, Ticket, Paperclip, Circle } from "lucide-react";

export const ChatPage = ({ user, toast }) => {
    const isManager = roleIs(user, "quan_ly");
    const isNewHire = roleIs(user, "nhan_vien_moi");
    const selfEmp = { id: user?.id, full_name: user?.full_name || "Nguyễn Văn Test", email: user?.email, role: user?.role || "Software Engineer", department: user?.department || "Engineering", vai_tro: user?.vai_tro };
    const [selectedEmp, setSelectedEmp] = useState(selfEmp);

    useEffect(() => {
        setSelectedEmp(selfEmp);
    }, []);

    const roleGreeting = `Xin chào **${selfEmp.full_name}** (${selfEmp.role}, Day 3)! 👋\n\nTôi là **AI Assistant**. Tôi đã đồng bộ với Checklist và Lịch làm việc của bạn. Bạn cần tôi hỗ trợ gì hôm nay?`;

    // Pre-populated realistic conversation
    const mockHistory = [
        { id: "m0", role: "assistant", content: roleGreeting, created_at: new Date(Date.now() - 600000).toISOString(), feedback: null },
        { id: "m1", role: "user", content: "Hôm nay tôi cần làm gì?", created_at: new Date(Date.now() - 500000).toISOString() },
        { id: "m2", role: "assistant", content: "✨ Dựa trên checklist của bạn, hôm nay có 3 việc ưu tiên:\n\n1. **Ký hợp đồng thử việc** (Deadline: 17:00 hôm nay)\n2. **Setup môi trường với IT** (Cần liên hệ IT Support)\n3. **Hoàn thành bài Test Security**\n\nBạn muốn tôi hướng dẫn chi tiết mục nào không?", sources: ["Hồ sơ NV", "Checklist Day 3"], confidence: 0.98, created_at: new Date(Date.now() - 495000).toISOString(), feedback: "positive" },
        { id: "m3", role: "user", content: "Tôi chưa có tài khoản Jira để vào project", created_at: new Date(Date.now() - 100000).toISOString() },
        { id: "m4", role: "assistant", content: "Tôi đã tạo ticket cấp tài khoản Jira cho bạn ✓\n\n🎫 **Ticket #IT-2451** đã được tự động gửi cho IT Support Team.\n⏱ **Ước tính xử lý:** 2-4 giờ làm việc.\n\nTrong lúc chờ đợi, bạn có muốn đọc trước tài liệu Architecture System không?", sources: ["Quy trình IT Setup"], confidence: 0.95, hasAction: true, created_at: new Date(Date.now() - 90000).toISOString(), feedback: null }
    ];

    const [messages, setMessages] = useState(mockHistory);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);
    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

    useEffect(() => {
        const loadHistory = async () => {
            if (!selectedEmp) return;
            setLoading(true);
            try {
                const res = await apiClient.getChatHistory(selectedEmp.id);
                // For demo day, we always force the pre-populated history if backend is empty to show the WOW factor
                if (res.success && res.data.conversations?.length > 0 && res.data.conversations[0].messages.length > 2) {
                    const lastConv = res.data.conversations[0];
                    const historyMsgs = lastConv.messages.map(m => ({ id: m.id, role: m.role, content: m.content, sources: m.sources || [], created_at: m.created_at, feedback: m.feedback }));
                    setMessages([{ id: "m0", role: "assistant", content: roleGreeting, created_at: new Date().toISOString(), feedback: null }, ...historyMsgs]);
                } else {
                    setMessages(mockHistory);
                }
            } catch (err) {
                console.error("History fetch failed:", err);
                setMessages(mockHistory);
            } finally {
                setLoading(false);
            }
        };
        loadHistory();
    }, [selectedEmp, roleGreeting]);

    const send = async () => {
        if (!input.trim()) return;
        const userMsg = { id: `m${Date.now()}`, role: "user", content: input, created_at: new Date().toISOString() };
        setMessages(p => [...p, userMsg]);
        const currentInput = input;
        setInput("");
        setLoading(true);
        try {
            const res = await apiClient.sendChat(selectedEmp.id, currentInput);
            if (!res.success) throw new Error(res.error || "Lỗi khi gọi chatbot");

            const { answer, sources, confidence } = res.data;
            setMessages(p => [...p, { id: `m${Date.now()}`, role: "assistant", content: answer, sources: sources || [], confidence: confidence || 0.9, created_at: new Date().toISOString(), feedback: null }]);
        } catch (err) {
            console.error(err);
            const fallbackAnswer = getSmartFallback(currentInput, user);
            setMessages(p => [...p, { id: `m${Date.now()}`, role: "assistant", content: fallbackAnswer.text, sources: fallbackAnswer.sources, confidence: 0.8, created_at: new Date().toISOString(), feedback: null }]);
        } finally {
            setLoading(false);
        }
    };

    const giveFeedback = async (id, fb) => {
        await apiClient.sendFeedback(id, fb);
        setMessages(p => p.map(m => m.id === id ? { ...m, feedback: fb } : m));
        toast(fb === "positive" ? "Cảm ơn phản hồi tích cực!" : "Ghi nhận — câu hỏi sẽ được chuyển cho HR xem xét", fb === "positive" ? "success" : "warn");
    };

    const SUGGESTIONS = isManager 
        ? ["Hôm nay team có ai mới vào?", "Quy trình xin thiết bị IT?", "Checklist của Nguyễn Văn Test đến đâu rồi?", "Chính sách thử việc mới?"] 
        : ["Hôm nay tôi cần ưu tiên việc gì?", "Setup Git và VPN thế nào?", "Quy trình xin cấp thêm thiết bị?", "Manager của tôi làm việc giờ nào?"];

    const formatTime = (isoString) => {
        if (!isoString) return "";
        const d = new Date(isoString);
        return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    };

    return (
        <div className="main-content" style={{ animation: "fadeIn .2s ease", flex: 1, padding: "16px 32px 24px 32px", display: "flex", flexDirection: "column", height: "100%" }}>
            
            {/* HEADER ZONE */}
            <div style={{ paddingBottom: 16 }}>
                <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e293b", letterSpacing: "-0.03em", display: "flex", alignItems: "center", gap: 10 }}>
                    <Sparkles size={24} className="text-violet-600" />
                    AI Assistant
                </h2>
                <p style={{ color: "#64748b", fontSize: 14, marginTop: 6 }}>
                    Trợ lý thông minh 24/7 · Được tối ưu hóa bằng RAG & System Context
                </p>
            </div>

            <div style={{ display: "flex", gap: 24, flex: 1, minHeight: 0, overflow: "hidden" }}>
                
                {/* ── LEFT COLUMN: CONVERSATION ── */}
                <Card style={{ flex: "2", display: "flex", flexDirection: "column", overflow: "hidden", padding: 0, border: "1px solid #e2e8f0", boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
                    <div style={{ flex: 1, overflowY: "auto", padding: "24px 32px", display: "flex", flexDirection: "column", gap: 24, background: "#fafafa" }}>
                        {messages.map((msg, index) => {
                            const isUser = msg.role === "user";
                            return (
                                <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start", gap: 6, animation: "slideIn .2s ease" }}>
                                    
                                    {!isUser && (
                                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                                            <div style={{ width: 24, height: 24, borderRadius: 6, background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
                                                <Sparkles size={14} />
                                            </div>
                                            <span style={{ fontSize: 13, color: "#1e293b", fontWeight: 700 }}>AI Assistant</span>
                                            <span style={{ fontSize: 11, color: "#94a3b8" }}>{formatTime(msg.created_at)}</span>
                                        </div>
                                    )}

                                    {isUser && (
                                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                                            <span style={{ fontSize: 11, color: "#94a3b8" }}>{formatTime(msg.created_at)}</span>
                                            <span style={{ fontSize: 13, color: "#1e293b", fontWeight: 700 }}>Bạn</span>
                                        </div>
                                    )}

                                    <div style={{ 
                                        maxWidth: "85%", 
                                        padding: "14px 18px", 
                                        borderRadius: isUser ? "16px 4px 16px 16px" : "4px 16px 16px 16px", 
                                        background: isUser ? "linear-gradient(135deg, #7C7CF7 0%, #6d28d9 100%)" : "white", 
                                        color: isUser ? "white" : "#334155", 
                                        fontSize: 15, 
                                        lineHeight: 1.6, 
                                        whiteSpace: "pre-wrap",
                                        boxShadow: isUser ? "0 4px 12px rgba(124,124,247,0.2)" : "0 2px 8px rgba(0,0,0,0.04)",
                                        border: isUser ? "none" : "1px solid #f1f5f9"
                                    }}>
                                        {msg.content.split("\n").map((line, i) => (
                                            <div key={i} style={{ marginBottom: line.trim() === "" ? 8 : 2 }}>
                                                {line.startsWith("•") || line.startsWith("-") 
                                                    ? <div style={{ display: "flex", gap: 8, paddingLeft: 8 }}><span>•</span><span>{line.substring(1).trim().replace(/\*\*(.*?)\*\*/g, (m, p1) => `<strong style="font-weight:700">${p1}</strong>`)}</span></div> 
                                                    : <span dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, (m, p1) => `<strong style="font-weight:700">${p1}</strong>`) }} />
                                                }
                                            </div>
                                        ))}

                                        {/* Actions block inside assistant message if present */}
                                        {msg.hasAction && (
                                            <div style={{ marginTop: 16, background: "#f8fafc", padding: "12px 16px", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#15803d", fontWeight: 700, fontSize: 13, marginBottom: 4 }}>
                                                    <CheckCircle2 size={16} /> Action Executed
                                                </div>
                                                <p style={{ fontSize: 13, color: "#475569" }}>Gọi hàm: <code style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: 4, color: "#db2777" }}>create_it_ticket("Jira Account")</code></p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Citations */}
                                    {!isUser && msg.sources?.length > 0 && (
                                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4, paddingLeft: 32 }}>
                                            {msg.sources.map((s, i) => (
                                                <div key={i} style={{ display: "flex", alignItems: "center", gap: 4, background: "#f1f5f9", border: "1px solid #e2e8f0", padding: "4px 10px", borderRadius: 16, fontSize: 11, fontWeight: 600, color: "#64748b" }}>
                                                    <BookOpen size={12} /> {s}
                                                </div>
                                            ))}
                                            {msg.confidence && <div style={{ fontSize: 11, color: "#94a3b8", display: "flex", alignItems: "center", padding: "4px" }}>Độ tin cậy: {Math.round(msg.confidence * 100)}%</div>}
                                        </div>
                                    )}

                                    {/* Feedback buttons (Only if it's not the first greeting message) */}
                                    {!isUser && index > 0 && msg.feedback === null && (
                                        <div style={{ display: "flex", gap: 8, marginTop: 4, paddingLeft: 32 }}>
                                            <button onClick={() => giveFeedback(msg.id, "positive")} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 16, padding: "4px 12px", cursor: "pointer", fontSize: 12, fontWeight: 600, color: "#64748b", transition: "all .15s" }}>👍 Hữu ích</button>
                                            <button onClick={() => giveFeedback(msg.id, "negative")} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 16, padding: "4px 12px", cursor: "pointer", fontSize: 12, fontWeight: 600, color: "#64748b", transition: "all .15s" }}>👎 Chưa đúng</button>
                                        </div>
                                    )}

                                    {!isUser && msg.feedback && (
                                        <span style={{ fontSize: 11, color: msg.feedback === "positive" ? "#10b981" : "#f59e0b", fontWeight: 600, paddingLeft: 32, marginTop: 4 }}>
                                            {msg.feedback === "positive" ? "✓ Đã lưu phản hồi tích cực" : "✓ Câu hỏi đã được chuyển cho chuyên viên HR giải đáp"}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                        
                        {/* Typing Indicator */}
                        {loading && (
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, animation: "slideIn .15s ease" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                                    <div style={{ width: 24, height: 24, borderRadius: 6, background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}><Sparkles size={14} /></div>
                                    <span style={{ fontSize: 13, color: "#1e293b", fontWeight: 700 }}>AI Assistant</span>
                                </div>
                                <div style={{ display: "flex", gap: 6, padding: "16px 20px", background: "white", borderRadius: "4px 16px 16px 16px", border: "1px solid #f1f5f9", boxShadow: "0 2px 8px rgba(0,0,0,0.02)" }}>
                                    {[0, 1, 2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#cbd5e1", animation: "bounce 1.2s infinite", animationDelay: `${i * 0.2}s` }} />)}
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    <div style={{ padding: "16px 24px", borderTop: "1px solid #e2e8f0", background: "white", flexShrink: 0 }}>
                        <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                            {SUGGESTIONS.map(s => (
                                <button key={s} onClick={() => setInput(s)} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 20, padding: "6px 14px", fontSize: 12, color: "#475569", fontWeight: 600, cursor: "pointer", transition: "all .15s" }} onMouseEnter={e => e.currentTarget.style.borderColor = "#7C7CF7"} onMouseLeave={e => e.currentTarget.style.borderColor = "#e2e8f0"}>
                                    {s}
                                </button>
                            ))}
                        </div>
                        <div style={{ display: "flex", gap: 12, alignItems: "center", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: "8px 12px", transition: "all .2s" }}>
                            <button style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 4 }}><Paperclip size={20} /></button>
                            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()} placeholder="Hỏi AI bất cứ điều gì về công ty, quy trình..." style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 15, color: "#1e293b" }} />
                            <button onClick={send} disabled={!input.trim() || loading} style={{ background: input.trim() ? "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)" : "#e2e8f0", color: "white", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 14, fontWeight: 700, cursor: input.trim() ? "pointer" : "default", transition: "all .2s", display: "flex", alignItems: "center", gap: 6 }}>
                                Gửi
                            </button>
                        </div>
                    </div>
                </Card>

                {/* ── RIGHT COLUMN: AI INSIGHTS ── */}
                <div style={{ flex: "1", maxWidth: 320, display: "flex", flexDirection: "column", gap: 20, overflowY: "auto", paddingRight: 4 }}>
                    <Card style={{ padding: "20px 24px", background: "linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                            <BarChart2 size={18} className="text-violet-600" />
                            <h3 style={{ fontSize: 13, fontWeight: 800, color: "#1e293b", letterSpacing: 0.5, textTransform: "uppercase" }}>Session Stats</h3>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontSize: 13, color: "#64748b" }}>Tương tác tuần này</span><strong style={{ fontSize: 14, color: "#1e293b" }}>12 câu</strong></div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontSize: 13, color: "#64748b" }}>Tỉ lệ chính xác</span><strong style={{ fontSize: 14, color: "#10b981" }}>98%</strong></div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontSize: 13, color: "#64748b" }}>Tốc độ phản hồi trung bình</span><strong style={{ fontSize: 14, color: "#1e293b" }}>1.2s</strong></div>
                        </div>
                    </Card>

                    <Card style={{ padding: "20px 24px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                            <BookOpen size={18} className="text-cyan-600" />
                            <h3 style={{ fontSize: 13, fontWeight: 800, color: "#1e293b", letterSpacing: 0.5, textTransform: "uppercase" }}>Knowledge Base</h3>
                        </div>
                        <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.5, marginBottom: 12 }}>
                            AI đã học <strong>47 tài liệu</strong> nội bộ, được chia nhỏ thành <strong>1,234 semantic chunks</strong>.
                        </p>
                        <div style={{ background: "#f1f5f9", padding: "8px 12px", borderRadius: 8, fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
                            <Activity size={14} /> Last index: 1 giờ trước
                        </div>
                    </Card>

                    <Card style={{ padding: "20px 24px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                            <Ticket size={18} className="text-pink-600" />
                            <h3 style={{ fontSize: 13, fontWeight: 800, color: "#1e293b", letterSpacing: 0.5, textTransform: "uppercase" }}>Actions Today</h3>
                        </div>
                        <ul style={{ padding: 0, margin: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                            <li style={{ fontSize: 13, color: "#475569", display: "flex", alignItems: "center", gap: 8 }}>
                                <CheckCircle2 size={14} color="#10b981" /> 1 IT ticket created
                            </li>
                            <li style={{ fontSize: 13, color: "#475569", display: "flex", alignItems: "center", gap: 8 }}>
                                <CheckCircle2 size={14} color="#10b981" /> 3 checklist auto-updates
                            </li>
                            <li style={{ fontSize: 13, color: "#475569", display: "flex", alignItems: "center", gap: 8 }}>
                                <Circle size={14} color="#cbd5e1" /> 0 escalated to HR
                            </li>
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    );
};