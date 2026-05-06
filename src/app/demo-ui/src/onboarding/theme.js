/* ── ZenHR-inspired Color Tokens ── */
export const C = {
  /* Primary — Soft Blue (ZenHR style) */
  navy: "#2563eb",
  navyDark: "#1e40af",
  navyMid: "#3b82f6",
  navyLight: "#60a5fa",
  navyGhost: "#eff6ff",
  navyFaint: "#f8fafc",
  accent: "#3b82f6",
  accentSoft: "#bfdbfe",

  /* AI Accent — Purple (only for AI elements) */
  ai: "#7c3aed",
  aiBg: "#f5f3ff",
  aiBorder: "#ddd6fe",

  /* Neutrals */
  white: "#ffffff",
  bg: "#f8fafc",
  bgCard: "#ffffff",
  text: "#1e293b",
  textMid: "#64748b",
  textLight: "#94a3b8",
  border: "#e2e8f0",
  borderLight: "#f1f5f9",

  /* Semantic */
  success: "#15803d",
  successMid: "#16a34a",
  successBg: "#f0fdf4",
  successBorder: "#bbf7d0",
  warn: "#b45309",
  warnBg: "#fffbeb",
  warnBorder: "#fde68a",
  danger: "#dc2626",
  dangerBg: "#fef2f2",
  dangerBorder: "#fecaca",
  info: "#0369a1",
  infoBg: "#f0f9ff",
  infoBorder: "#bae6fd",
  orange: "#ea580c",
  orangeBg: "#fff7ed",

  /* Sidebar — Dark neutral (ZenHR style) */
  sidebar: "#0f172a",
  sidebarHover: "rgba(255,255,255,.08)",
  sidebarActive: "rgba(255,255,255,.12)",
};

export const GS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: ${C.bg}; color: ${C.text}; -webkit-font-smoothing: antialiased; letter-spacing: -0.01em; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: ${C.textLight}; }
  input, textarea, select { font-family: 'Inter', sans-serif; font-size: 14px; border: 1px solid ${C.border}; border-radius: 8px; padding: 9px 12px; outline: none; background: ${C.white}; color: ${C.text}; transition: border-color .15s, box-shadow .15s; width: 100%; }
  input:focus, textarea:focus, select:focus { border-color: ${C.navy}; box-shadow: 0 0 0 3px rgba(37,99,235,.08); }
  input::placeholder, textarea::placeholder { color: ${C.textLight}; }
  button { font-family: 'Inter', sans-serif; cursor: pointer; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeIn { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:.5; } }
  @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-4px)} }
  @keyframes slideIn { from { transform:translateX(-6px); opacity:0; } to { transform:translateX(0); opacity:1; } }
  @keyframes loginFadeUp { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
  @keyframes loginSlideLeft { from { opacity:0; transform:translateX(40px); } to { opacity:1; transform:translateX(0); } }
  @keyframes floatOrb { 0%,100% { transform:translate(0,0) scale(1); } 33% { transform:translate(30px,-20px) scale(1.05); } 66% { transform:translate(-20px,15px) scale(.96); } }
  @keyframes floatOrb2 { 0%,100% { transform:translate(0,0) scale(1); } 33% { transform:translate(-25px,20px) scale(1.08); } 66% { transform:translate(20px,-10px) scale(.93); } }
  @keyframes shimmer { from { background-position: -200% 0; } to { background-position: 200% 0; } }
  @keyframes gridFlow { from { opacity:0; } to { opacity:.07; } }
  .login-input { transition: border-color .2s, box-shadow .2s, background .2s !important; }
  .login-input:focus { border-color: rgba(255,255,255,.7) !important; box-shadow: 0 0 0 3px rgba(255,255,255,.12) !important; background: rgba(255,255,255,.18) !important; }
  .login-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 32px rgba(0,0,0,.3) !important; }
  .login-btn:active { transform: translateY(0); }
  .login-btn { transition: all .2s ease !important; }
  .quick-acc:hover { background: rgba(255,255,255,.14) !important; border-color: rgba(255,255,255,.3) !important; }
  .quick-acc { transition: all .15s ease !important; }
`;