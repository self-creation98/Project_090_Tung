import { C } from "../theme";
import { useState } from "react";

export const LoginPage = ({ onLogin, loading, error }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);

    const canSubmit = email && password && !loading;

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            background: C.bg,
            position: "relative",
            overflow: "hidden",
            fontFamily: "'Plus Jakarta Sans', sans-serif"
        }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
                
                .noise-bg {
                    position: absolute; inset: 0; pointer-events: none; mix-blend-mode: overlay; z-index: 0; opacity: 0.35;
                    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
                }
                @keyframes float3D {
                    0% { transform: translateY(0px); }
                    50% { transform: translateY(-12px); }
                    100% { transform: translateY(0px); }
                }
                .btn-cta {
                    background: #1d4ed8 !important;
                    border-top: 1px solid rgba(255,255,255,0.2) !important;
                    transition: all 180ms cubic-bezier(0.4, 0, 0.2, 1) !important;
                    box-shadow: 0 4px 14px 0 rgba(29, 78, 216, 0.39), inset 0 1px 0 0 rgba(255,255,255,0.2) !important;
                }
                .btn-cta:hover:not(:disabled) {
                    transform: scale(1.02);
                    box-shadow: 0 8px 24px -4px rgba(29, 78, 216, 0.5), inset 0 1px 0 0 rgba(255,255,255,0.3) !important;
                    filter: brightness(1.05);
                }
                .btn-cta:active:not(:disabled) {
                    transform: scale(0.98);
                    box-shadow: 0 2px 6px 0 rgba(29, 78, 216, 0.4), inset 0 1px 0 0 rgba(255,255,255,0.1) !important;
                }
                .btn-cta:disabled {
                    opacity: 0.55 !important;
                    cursor: not-allowed !important;
                    box-shadow: none !important;
                }
            `}</style>
            
            {/* Signature Brand Aurora & Noise */}
            <div style={{ position: "absolute", top: "-20%", right: "-10%", width: "70%", height: "70%", background: "radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 60%)", filter: "blur(80px)", zIndex: 0 }} />
            <div style={{ position: "absolute", bottom: "-20%", left: "-10%", width: "70%", height: "70%", background: "radial-gradient(circle, rgba(79,70,229,0.12) 0%, transparent 60%)", filter: "blur(80px)", zIndex: 0 }} />
            <div className="noise-bg" />
            {/* Logo top-left */}
            <div style={{ position: "absolute", top: 28, left: 32, display: "flex", alignItems: "center", gap: 10, zIndex: 10 }}>
                <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: C.bgCard, border: `1px solid ${C.border}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 'calc(18px * var(--text-scale, 1))', boxShadow: "0 1px 3px rgba(0,0,0,.06)",
                }}>🚀</div>
                <span style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 700, color: C.text, letterSpacing: "-0.02em" }}>OnBoard AI</span>
            </div>

            {/* Decorative arcs */}
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 900, height: 900, borderRadius: "50%", border: "1px solid rgba(148,163,184,.06)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 650, height: 650, borderRadius: "50%", border: "1px solid rgba(148,163,184,.08)", pointerEvents: "none" }} />

            {/* Centered container to hold everything safely without absolute overlaps */}
            <div style={{
                position: "relative", zIndex: 1,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 160,
                maxWidth: 1600, width: "100%", margin: "0 auto", padding: "40px 60px",
            }}>
                {/* Left — Welcome Section */}
                <div style={{
                    flex: "0 0 440px", display: "flex", flexDirection: "column", justifyContent: "center",
                    animation: "loginFadeUp .5s ease both",
                }}>
                    <div>

                        <h1 style={{
                            fontSize: 'calc(48px * var(--text-scale, 1))', fontWeight: 800, color: "#1d4ed8",
                            lineHeight: 1.15, letterSpacing: "-0.04em", marginBottom: 16, marginTop: 60,
                            WebkitTextFillColor: "initial", background: "none",
                        }}>
                            Chào mừng đến với<br />OnBoard AI 👋
                        </h1>

                        <p style={{
                            fontSize: 'calc(16px * var(--text-scale, 1))', color: C.textMid, lineHeight: 1.7, marginBottom: 36,
                        }}>
                            Tự động hóa Onboarding — Trải nghiệm thông minh, kết nối liền mạch.
                        </p>

                        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "flex-start", animation: "float3D 6s ease-in-out infinite", marginTop: -30 }}>
                            <img src="/illustration_3d_transparent.png" alt="Onboarding Team" style={{
                                height: 440, width: "auto", objectFit: "contain",
                                zIndex: 0, pointerEvents: "none",
                                opacity: 0.8, filter: "saturate(0.65)"
                            }} />
                        </div>
                    </div>
                </div>

                {/* Right — Login Card Group */}
                <div style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    animation: "loginSlideLeft .55s ease both", position: "relative"
                }}>
                    {/* Ambient Glow / Shadow anchor */}
                    <div style={{
                        position: "absolute",
                        width: 340, height: 340,
                        background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 60%)",
                        filter: "blur(40px)", zIndex: 0,
                        transform: "translateY(15px)",
                    }} />
                    
                    {/* Actual Card */}
                    <div style={{
                        position: "relative", zIndex: 1,
                        width: 380, flexShrink: 0,
                        background: "linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.5) 100%)",
                        backdropFilter: "blur(40px)",
                        WebkitBackdropFilter: "blur(40px)",
                        border: "1px solid rgba(255,255,255,0.8)",
                        borderRadius: 24,
                        padding: "36px 40px 32px",
                        boxShadow: "0 50px 100px -20px rgba(15,23,42,0.15), inset 0 1px 0 0 rgba(255,255,255,0.9), inset 0 0 20px rgba(255,255,255,0.5)",
                    }}>
                        {/* Icon */}
                        <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
                            <div style={{
                                width: 50, height: 50, borderRadius: 14,
                                background: "#f0f9ff", border: "1px solid #e0f2fe",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 'calc(24px * var(--text-scale, 1))',
                            }}>🚀</div>
                        </div>

                        <div style={{ textAlign: "center", marginBottom: 28 }}>
                            <h2 style={{ fontSize: 'calc(24px * var(--text-scale, 1))', fontWeight: 800, color: C.text, letterSpacing: "-0.05em", marginBottom: 6 }}>Đăng nhập</h2>
                            <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.textMid, lineHeight: 1.6, opacity: 0.65, letterSpacing: "-0.01em" }}>Đăng nhập bằng tài khoản công ty</p>
                        </div>

                        {error && (
                            <div style={{
                                background: C.dangerBg, border: "1px solid #fecaca",
                                borderRadius: 10, padding: "10px 14px",
                                fontSize: 'calc(13px * var(--text-scale, 1))', color: "#dc2626", marginBottom: 18,
                                fontWeight: 600, display: "flex", gap: 8, alignItems: "center",
                            }}>
                                <span>⚠</span> {error}
                            </div>
                        )}

                        {/* Email */}
                        <div style={{ marginBottom: 16 }}>
                            <label htmlFor="login-email" style={{ display: "block", fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: "#334155", marginBottom: 6, textAlign: "left" }}>Email công ty</label>
                            <div style={{ position: "relative" }}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.textLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                                <input
                                    id="login-email"
                                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                                    placeholder="Nhập email của bạn"
                                    style={{
                                        width: "100%", padding: "12px 14px 12px 40px", fontSize: 'calc(14px * var(--text-scale, 1))',
                                        background: C.bg, border: `1px solid ${C.border}`,
                                        borderRadius: 10, color: C.text, outline: "none",
                                        transition: "border-color .15s, box-shadow .15s",
                                    }}
                                    onFocus={e => { e.target.style.borderColor = "#93c5fd"; e.target.style.boxShadow = "0 0 0 3px rgba(59,130,246,.08)"; }}
                                    onBlur={e => { e.target.style.borderColor = C.border; e.target.style.boxShadow = "none"; }}
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div style={{ marginBottom: 20 }}>
                            <label htmlFor="login-password" style={{ display: "block", fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600, color: "#334155", marginBottom: 6, textAlign: "left" }}>Mật khẩu</label>
                            <div style={{ position: "relative" }}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.textLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                <input
                                    id="login-password"
                                    type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                                    onKeyDown={e => e.key === "Enter" && canSubmit && onLogin(email, password)}
                                    placeholder="Nhập mật khẩu"
                                    style={{
                                        width: "100%", padding: "12px 44px 12px 40px", fontSize: 'calc(14px * var(--text-scale, 1))',
                                        background: C.bg, border: `1px solid ${C.border}`,
                                        borderRadius: 10, color: C.text, outline: "none",
                                        transition: "border-color .15s, box-shadow .15s",
                                    }}
                                    onFocus={e => { e.target.style.borderColor = "#93c5fd"; e.target.style.boxShadow = "0 0 0 3px rgba(59,130,246,.08)"; }}
                                    onBlur={e => { e.target.style.borderColor = C.border; e.target.style.boxShadow = "none"; }}
                                />
                                <button onClick={() => setShowPass(p => !p)} style={{
                                    position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                                    background: "none", border: "none", color: C.textLight,
                                    padding: 0, cursor: "pointer", display: "flex", alignItems: "center"
                                }}>
                                    {showPass ? (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                                    ) : (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                            <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                                <input type="checkbox" style={{ cursor: "pointer", width: 16, height: 16, accentColor: "#1d4ed8" }} />
                                <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, fontWeight: 500 }}>Ghi nhớ đăng nhập</span>
                            </label>
                            <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: "#1d4ed8", fontWeight: 600, cursor: "pointer" }}>Quên mật khẩu?</span>
                        </div>

                        <button
                            className="btn-cta"
                            onClick={() => onLogin(email, password)}
                            disabled={!canSubmit}
                            style={{
                                width: "100%", padding: "13px",
                                border: "none", borderRadius: 12,
                                color: C.bgCard, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 700,
                                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                            }}
                        >
                            {loading && <div style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin .7s linear infinite" }} />}
                            {loading ? "Đang đăng nhập..." : "Đăng nhập →"}
                        </button>

                        {/* Divider */}
                        <div style={{ display: "flex", alignItems: "center", margin: "24px 0 16px" }}>
                            <div style={{ flex: 1, height: 1, background: C.border }}></div>
                            <span style={{ padding: "0 12px", fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textLight, fontWeight: 500 }}>Hoặc</span>
                            <div style={{ flex: 1, height: 1, background: C.border }}></div>
                        </div>

                        {/* Google SSO Button */}
                        <button
                            onClick={() => alert("Chức năng đăng nhập Google SSO đang được tích hợp...")}
                            type="button"
                            style={{
                                width: "100%", padding: "12px",
                                background: C.bgCard,
                                border: `1px solid ${C.border}`, borderRadius: 12,
                                color: "#334155", fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600,
                                cursor: "pointer",
                                display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
                                transition: "all .2s ease",
                                boxShadow: "0 1px 2px rgba(0,0,0,.05)",
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.background = C.bg;
                                e.currentTarget.style.borderColor = C.border;
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.background = C.bgCard;
                                e.currentTarget.style.borderColor = C.border;
                            }}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                            </svg>
                            Đăng nhập với Google
                        </button>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, textAlign: "center" }}>
                <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textLight, marginBottom: 4 }}>
                    © 2026 OnBoard AI · AI-Powered Onboarding Platform
                </p>
                <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>
                    Gặp sự cố đăng nhập? <a href="#" onClick={e => e.preventDefault()} style={{ color: "#1d4ed8", textDecoration: "none", fontWeight: 500 }}>Liên hệ IT/Admin</a>
                </p>
            </div>
        </div>
    );
};