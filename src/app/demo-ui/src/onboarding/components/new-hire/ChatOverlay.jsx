import { C } from "../../theme";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "../../apiClient";
import { Avatar } from "../common";
import { X, Send, Sparkles, AlertCircle } from "lucide-react";
import { getSmartFallback } from "../../utils/chatFallback";

export const ChatOverlay = ({ user, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    const roleGreeting = `Xin chào **${user?.full_name || "bạn"}**! 👋\n\nTôi là **AI Assistant**. Bạn cần tôi hỗ trợ gì hôm nay?`;

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    useEffect(() => {
        const loadHistory = async () => {
            setLoading(true);
            try {
                const res = await apiClient.getChatHistory(user?.id);
                if (res.success && res.data.conversations?.length > 0 && res.data.conversations[0].messages.length > 2) {
                    const lastConv = res.data.conversations[0];
                    const historyMsgs = lastConv.messages.map(m => ({ id: m.id, role: m.role, content: m.content, sources: m.sources || [], created_at: m.created_at }));
                    setMessages([{ id: "m0", role: "assistant", content: roleGreeting, created_at: new Date().toISOString() }, ...historyMsgs]);
                } else {
                    setMessages([{ id: "m0", role: "assistant", content: roleGreeting, created_at: new Date().toISOString() }]);
                }
            } catch (err) {
                setMessages([{ id: "m0", role: "assistant", content: roleGreeting, created_at: new Date().toISOString() }]);
            } finally {
                setLoading(false);
            }
        };
        if (user?.id) loadHistory();
    }, [user?.id, roleGreeting]);

    const send = async () => {
        if (!input.trim() || loading) return;
        const userMsg = { id: `m${Date.now()}`, role: "user", content: input, created_at: new Date().toISOString() };
        setMessages(p => [...p, userMsg]);
        const currentInput = input;
        setInput("");
        setLoading(true);
        try {
            const res = await apiClient.sendChat(user.id, currentInput);
            if (!res.success) throw new Error("Lỗi khi gọi chatbot");
            setMessages(p => [...p, { id: `m${Date.now()}`, role: "assistant", content: res.data.answer, sources: res.data.sources || [], created_at: new Date().toISOString() }]);
        } catch (err) {
            const fallback = getSmartFallback(currentInput, user);
            setMessages(p => [...p, { id: `m${Date.now()}`, role: "assistant", content: fallback.text, sources: fallback.sources, created_at: new Date().toISOString() }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: "fixed", bottom: 90, right: 24, width: 400, height: 600,
            background: C.bgCard, borderRadius: 12, boxShadow: "0 10px 40px rgba(0,0,0,0.15)",
            display: "flex", flexDirection: "column", overflow: "hidden", zIndex: 1000,
            border: "1px solid var(--color-border-default)", animation: "fadeIn .2s ease-out"
        }}>
            {/* Header */}
            <div style={{ background: "var(--color-primary)", color: C.bgCard, padding: "16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Sparkles size={16} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600 }}>Trợ lý HR</h3>
                        <p style={{ margin: 0, fontSize: 'calc(12px * var(--text-scale, 1))', opacity: 0.9 }}>Luôn sẵn sàng hỗ trợ</p>
                    </div>
                </div>
                <button onClick={onClose} style={{ background: "none", border: "none", color: C.bgCard, cursor: "pointer", opacity: 0.8 }}><X size={20} /></button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, padding: 16, overflowY: "auto", display: "flex", flexDirection: "column", gap: 16, background: "var(--color-bg-page)" }}>
                {messages.map((m, i) => (
                    <div key={m.id || i} style={{ display: "flex", gap: 12, flexDirection: m.role === "user" ? "row-reverse" : "row" }}>
                        {m.role === "assistant" && (
                            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--color-primary-soft)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <Sparkles size={16} color="var(--color-primary)" />
                            </div>
                        )}
                        <div style={{
                            background: m.role === "user" ? "var(--color-primary)" : C.bgCard,
                            color: m.role === "user" ? C.bgCard : "var(--color-text-primary)",
                            padding: "12px 16px", borderRadius: 12, border: m.role === "user" ? "none" : "1px solid var(--color-border-default)",
                            maxWidth: "85%", fontSize: 'calc(14px * var(--text-scale, 1))', lineHeight: 1.5,
                            borderTopRightRadius: m.role === "user" ? 4 : 12, borderTopLeftRadius: m.role === "assistant" ? 4 : 12,
                            boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
                        }}>
                            <div style={{ whiteSpace: "pre-wrap" }} dangerouslySetInnerHTML={{ __html: m.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                            {m.sources?.length > 0 && (
                                <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--color-border-subtle)", fontSize: 'calc(12px * var(--text-scale, 1))', color: "var(--color-text-secondary)" }}>
                                    Nguồn: {m.sources.join(", ")}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div style={{ display: "flex", gap: 12 }}>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--color-primary-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}><Sparkles size={16} color="var(--color-primary)" /></div>
                        <div style={{ background: C.bgCard, padding: "12px 16px", borderRadius: 12, border: "1px solid var(--color-border-default)", display: "flex", alignItems: "center", gap: 4 }}>
                            <span className="dot-typing" style={{ width: 6, height: 6, background: "var(--color-text-tertiary)", borderRadius: "50%", animation: "blink 1s infinite" }}></span>
                            <span className="dot-typing" style={{ width: 6, height: 6, background: "var(--color-text-tertiary)", borderRadius: "50%", animation: "blink 1s infinite .2s" }}></span>
                            <span className="dot-typing" style={{ width: 6, height: 6, background: "var(--color-text-tertiary)", borderRadius: "50%", animation: "blink 1s infinite .4s" }}></span>
                        </div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: 16, background: C.bgCard, borderTop: "1px solid var(--color-border-default)" }}>
                <div style={{ display: "flex", gap: 8 }}>
                    <input
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && send()}
                        placeholder="Hỏi AI bất kỳ điều gì..."
                        style={{ flex: 1, padding: "10px 16px", borderRadius: 20, border: "1px solid var(--color-border-default)", outline: "none", fontSize: 'calc(14px * var(--text-scale, 1))', background: "var(--color-bg-page)" }}
                        disabled={loading}
                    />
                    <button onClick={send} disabled={!input.trim() || loading} style={{
                        width: 40, height: 40, borderRadius: "50%", border: "none",
                        background: input.trim() ? "var(--color-primary)" : "var(--color-bg-subtle)",
                        color: input.trim() ? C.bgCard : "var(--color-text-tertiary)",
                        display: "flex", alignItems: "center", justifyContent: "center", cursor: input.trim() ? "pointer" : "default", transition: "all .2s"
                    }}>
                        <Send size={18} style={{ marginLeft: 2 }} />
                    </button>
                </div>
            </div>
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes blink { 0%, 100% { opacity: .4; } 50% { opacity: 1; } }
            `}} />
        </div>
    );
};
