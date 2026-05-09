import { useState, useRef, useEffect, useCallback } from "react";
import { Sparkles, X, Send, Maximize2 } from "lucide-react";
import { C } from "../theme";
import { apiClient } from "../apiClient";
import { roleIs } from "../utils/role";
import { getSmartFallback } from "../utils/chatFallback";

/* ─── Suggestions by role ─── */
const SUGGESTIONS = {
    hr_admin: ["Tình hình onboarding tuần này?", "NV nào cần can thiệp gấp?", "Tổng hợp NV quá hạn"],
    quan_ly: ["Team tôi có ai mới vào?", "Checklist NV mới đến đâu?", "Chính sách thử việc?"],
    nhan_vien_moi: ["Hôm nay tôi cần làm gì?", "Setup Git và VPN?", "Quy trình xin cấp thiết bị?"],
    default: ["Tôi cần hỗ trợ gì?", "Chính sách công ty?"],
};

function getSuggestions(user) {
    if (roleIs(user, "hr_admin")) return SUGGESTIONS.hr_admin;
    if (roleIs(user, "quan_ly")) return SUGGESTIONS.quan_ly;
    if (roleIs(user, "nhan_vien_moi")) return SUGGESTIONS.nhan_vien_moi;
    return SUGGESTIONS.default;
}

/* ─── Format time ─── */
function formatTime(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

/* ─── Main Component ─── */
export const ChatBubble = ({ user, onNavigateToChat, isMobile, currentPage }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [hasLoaded, setHasLoaded] = useState(false);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    const greeting = `Xin chào **${user?.full_name || "bạn"}**! 👋\n\nTôi là **AI Assistant**. Bạn cần tôi hỗ trợ gì?`;

    // Auto-scroll to bottom
    useEffect(() => {
        if (isOpen) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading, isOpen]);

    // Focus input when opened
    useEffect(() => {
        if (isOpen) setTimeout(() => inputRef.current?.focus(), 200);
    }, [isOpen]);

    // Load chat history once when first opened
    const loadHistory = useCallback(async () => {
        if (hasLoaded || !user?.id) return;
        setLoading(true);
        try {
            const res = await apiClient.getChatHistory(user.id);
            if (res.success && res.data.conversations?.length > 0 && res.data.conversations[0].messages.length > 2) {
                const lastConv = res.data.conversations[0];
                const historyMsgs = lastConv.messages.map(m => ({
                    id: m.id, role: m.role, content: m.content,
                    sources: m.sources || [], created_at: m.created_at,
                    feedback: m.feedback || null,
                }));
                setMessages([
                    { id: "m0", role: "assistant", content: greeting, created_at: new Date().toISOString() },
                    ...historyMsgs,
                ]);
            } else {
                setMessages([{ id: "m0", role: "assistant", content: greeting, created_at: new Date().toISOString() }]);
            }
        } catch {
            setMessages([{ id: "m0", role: "assistant", content: greeting, created_at: new Date().toISOString() }]);
        } finally {
            setLoading(false);
            setHasLoaded(true);
        }
    }, [user?.id, greeting, hasLoaded]);

    useEffect(() => {
        if (isOpen && !hasLoaded) loadHistory();
    }, [isOpen, hasLoaded, loadHistory]);

    // Send message
    const send = async () => {
        if (!input.trim() || loading) return;
        const userMsg = { id: `m${Date.now()}`, role: "user", content: input, created_at: new Date().toISOString() };
        setMessages(p => [...p, userMsg]);
        const currentInput = input;
        setInput("");
        setLoading(true);
        try {
            const res = await apiClient.sendChat(user.id, currentInput);
            if (!res.success) throw new Error("Lỗi");
            setMessages(p => [...p, {
                id: `m${Date.now()}`, role: "assistant",
                content: res.data.answer, sources: res.data.sources || [],
                created_at: new Date().toISOString(), feedback: null,
            }]);
        } catch {
            const fallback = getSmartFallback(currentInput, user);
            setMessages(p => [...p, {
                id: `m${Date.now()}`, role: "assistant",
                content: fallback.text, sources: fallback.sources,
                created_at: new Date().toISOString(), feedback: null,
            }]);
        } finally {
            setLoading(false);
        }
    };

    // Feedback
    const giveFeedback = async (id, fb) => {
        try { await apiClient.sendFeedback(id, fb); } catch { /* ignore */ }
        setMessages(p => p.map(m => m.id === id ? { ...m, feedback: fb } : m));
    };

    // Expand to full page
    const handleExpand = () => {
        setIsOpen(false);
        onNavigateToChat();
    };

    // Hide when on chat page
    if (currentPage === "chat") return null;

    const suggestions = getSuggestions(user);
    const chatboxWidth = isMobile ? "calc(100vw - 32px)" : 400;
    const chatboxHeight = isMobile ? "70vh" : 520;

    return (
        <>
            {/* ─── Chatbox Popup ─── */}
            {isOpen && (
                <div
                    style={{
                        position: "fixed",
                        bottom: isMobile ? 16 : 90,
                        right: isMobile ? 16 : 24,
                        width: chatboxWidth,
                        height: chatboxHeight,
                        background: C.bgCard,
                        borderRadius: 16,
                        boxShadow: "0 20px 60px -15px rgba(0,0,0,0.25), 0 0 0 1px rgba(0,0,0,0.05)",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        zIndex: 1000,
                        animation: "chatBubbleSlideUp .25s cubic-bezier(.16,1,.3,1)",
                    }}
                >
                    {/* Header */}
                    <div style={{
                        background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)",
                        color: "#fff",
                        padding: "14px 16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexShrink: 0,
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{
                                width: 32, height: 32, borderRadius: "50%",
                                background: "rgba(255,255,255,0.2)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                                <Sparkles size={16} />
                            </div>
                            <div>
                                <div style={{ fontSize: "calc(15px * var(--text-scale, 1))", fontWeight: 700 }}>Trợ lý HR</div>
                                <div style={{ fontSize: "calc(11px * var(--text-scale, 1))", opacity: 0.85 }}>Luôn sẵn sàng hỗ trợ</div>
                            </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                            <button
                                onClick={handleExpand}
                                title="Mở rộng"
                                style={{
                                    background: "rgba(255,255,255,0.15)", border: "none", color: "#fff",
                                    cursor: "pointer", width: 30, height: 30, borderRadius: 8,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    transition: "background .15s",
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.25)"}
                                onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.15)"}
                            >
                                <Maximize2 size={14} />
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                title="Đóng"
                                style={{
                                    background: "rgba(255,255,255,0.15)", border: "none", color: "#fff",
                                    cursor: "pointer", width: 30, height: 30, borderRadius: 8,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    transition: "background .15s",
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.25)"}
                                onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.15)"}
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div style={{
                        flex: 1, padding: 16, overflowY: "auto",
                        display: "flex", flexDirection: "column", gap: 12,
                        background: C.bg,
                    }}>
                        {messages.map((m) => (
                            <div key={m.id} style={{
                                display: "flex", gap: 8,
                                flexDirection: m.role === "user" ? "row-reverse" : "row",
                            }}>
                                {m.role === "assistant" && (
                                    <div style={{
                                        width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                                        background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                    }}>
                                        <Sparkles size={13} color="#fff" />
                                    </div>
                                )}
                                <div style={{
                                    maxWidth: "80%",
                                    padding: "10px 14px",
                                    borderRadius: m.role === "user" ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
                                    background: m.role === "user"
                                        ? "linear-gradient(135deg, #7C7CF7 0%, #6d28d9 100%)"
                                        : C.bgCard,
                                    color: m.role === "user" ? "#fff" : C.text,
                                    fontSize: "calc(13px * var(--text-scale, 1))",
                                    lineHeight: 1.5,
                                    border: m.role === "user" ? "none" : `1px solid ${C.border}`,
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                                }}>
                                    <div
                                        style={{ whiteSpace: "pre-wrap" }}
                                        dangerouslySetInnerHTML={{
                                            __html: m.content.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>"),
                                        }}
                                    />
                                    {m.sources?.length > 0 && (
                                        <div style={{
                                            marginTop: 6, paddingTop: 6,
                                            borderTop: `1px solid ${C.borderLight}`,
                                            fontSize: "calc(11px * var(--text-scale, 1))",
                                            color: C.textLight,
                                        }}>
                                            📚 {m.sources.join(", ")}
                                        </div>
                                    )}
                                    {/* Feedback buttons — inside bubble */}
                                    {m.role === "assistant" && m.id !== "m0" && m.feedback === null && (
                                        <div style={{ display: "flex", gap: 6, marginTop: 8, paddingTop: 8, borderTop: `1px solid ${C.borderLight}` }}>
                                            <button onClick={() => giveFeedback(m.id, "positive")} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 16, padding: "3px 10px", cursor: "pointer", fontSize: "calc(11px * var(--text-scale, 1))", fontWeight: 600, color: C.textMid, transition: "all .15s" }}>👍 Hữu ích</button>
                                            <button onClick={() => giveFeedback(m.id, "negative")} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 16, padding: "3px 10px", cursor: "pointer", fontSize: "calc(11px * var(--text-scale, 1))", fontWeight: 600, color: C.textMid, transition: "all .15s" }}>👎 Chưa đúng</button>
                                        </div>
                                    )}
                                    {m.role === "assistant" && m.feedback && (
                                        <div style={{ fontSize: "calc(11px * var(--text-scale, 1))", color: m.feedback === "positive" ? "#10b981" : "#f59e0b", fontWeight: 600, marginTop: 6 }}>
                                            {m.feedback === "positive" ? "✓ Đã lưu phản hồi tích cực" : "✓ Câu hỏi đã được chuyển cho HR giải đáp"}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Typing indicator */}
                        {loading && (
                            <div style={{ display: "flex", gap: 8 }}>
                                <div style={{
                                    width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                                    background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                }}>
                                    <Sparkles size={13} color="#fff" />
                                </div>
                                <div style={{
                                    background: C.bgCard, padding: "10px 14px", borderRadius: "4px 14px 14px 14px",
                                    border: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 4,
                                }}>
                                    {[0, 1, 2].map(i => (
                                        <span key={i} style={{
                                            width: 6, height: 6, borderRadius: "50%", background: C.textLight,
                                            animation: "bounce 1.2s infinite", animationDelay: `${i * 0.2}s`,
                                        }} />
                                    ))}
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Suggestions */}
                    {messages.length <= 1 && (
                        <div style={{
                            padding: "8px 16px", display: "flex", gap: 6, flexWrap: "wrap",
                            borderTop: `1px solid ${C.border}`, background: C.bgCard,
                        }}>
                            {suggestions.map(s => (
                                <button
                                    key={s}
                                    onClick={() => { setInput(s); setTimeout(() => inputRef.current?.focus(), 50); }}
                                    style={{
                                        background: C.bg, border: `1px solid ${C.border}`,
                                        borderRadius: 16, padding: "5px 12px",
                                        fontSize: "calc(11px * var(--text-scale, 1))",
                                        color: C.textMid, fontWeight: 600, cursor: "pointer",
                                        transition: "all .15s", whiteSpace: "nowrap",
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.borderColor = "#7C7CF7"}
                                    onMouseLeave={e => e.currentTarget.style.borderColor = C.border}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div style={{
                        padding: "12px 16px", background: C.bgCard,
                        borderTop: `1px solid ${C.border}`, flexShrink: 0,
                    }}>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            <input
                                ref={inputRef}
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
                                placeholder="Hỏi AI bất kỳ điều gì..."
                                disabled={loading}
                                style={{
                                    flex: 1, padding: "10px 14px", borderRadius: 20,
                                    border: `1px solid ${C.border}`, outline: "none",
                                    fontSize: "calc(13px * var(--text-scale, 1))",
                                    background: C.bg, color: C.text,
                                    transition: "border-color .15s",
                                }}
                            />
                            <button
                                onClick={send}
                                disabled={!input.trim() || loading}
                                style={{
                                    width: 36, height: 36, borderRadius: "50%", border: "none",
                                    background: input.trim()
                                        ? "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)"
                                        : C.borderLight,
                                    color: input.trim() ? "#fff" : C.textLight,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    cursor: input.trim() ? "pointer" : "default",
                                    transition: "all .2s", flexShrink: 0,
                                }}
                            >
                                <Send size={16} style={{ marginLeft: 1 }} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Floating Bubble Button ─── */}
            <button
                onClick={() => setIsOpen(o => !o)}
                style={{
                    position: "fixed",
                    bottom: 24,
                    right: 24,
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    background: isOpen
                        ? C.border
                        : "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)",
                    boxShadow: isOpen
                        ? "0 4px 12px rgba(0,0,0,0.1)"
                        : "0 10px 25px -5px rgba(124,124,247,0.5)",
                    border: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: isOpen ? C.textMid : "#fff",
                    cursor: "pointer",
                    zIndex: 1001,
                    transition: "transform .2s, box-shadow .2s, background .2s",
                }}
                onMouseEnter={e => {
                    if (!isOpen) {
                        e.currentTarget.style.transform = "scale(1.08)";
                        e.currentTarget.style.boxShadow = "0 15px 35px -5px rgba(124,124,247,0.6)";
                    }
                }}
                onMouseLeave={e => {
                    e.currentTarget.style.transform = "scale(1)";
                    if (!isOpen) {
                        e.currentTarget.style.boxShadow = "0 10px 25px -5px rgba(124,124,247,0.5)";
                    }
                }}
                title={isOpen ? "Đóng chat" : "Hỏi đáp AI 24/7"}
            >
                {isOpen ? <X size={22} /> : <Sparkles size={24} />}
            </button>

            {/* ─── Animation Keyframe ─── */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes chatBubbleSlideUp {
                    from { opacity: 0; transform: translateY(16px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}} />
        </>
    );
};
