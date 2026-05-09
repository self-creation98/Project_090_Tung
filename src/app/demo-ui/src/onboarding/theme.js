export const C = {
  navy: "var(--c-navy)",
  navyDark: "var(--c-navy-dark)",
  navyMid: "var(--c-navy-mid)",
  navyLight: "var(--c-navy-light)",
  navyGhost: "var(--c-navy-ghost)",
  navyFaint: "var(--c-navy-faint)",
  accent: "var(--c-accent)",
  accentSoft: "var(--c-accent-soft)",

  ai: "var(--c-ai)",
  aiBg: "var(--c-ai-bg)",
  aiBorder: "var(--c-ai-border)",

  white: "var(--c-white)",
  bg: "var(--c-bg)",
  bgCard: "var(--c-bg-card)",
  text: "var(--c-text)",
  textMid: "var(--c-text-mid)",
  textLight: "var(--c-text-light)",
  border: "var(--c-border)",
  borderLight: "var(--c-border-light)",

  success: "var(--c-success)",
  successMid: "var(--c-success-mid)",
  successBg: "var(--c-success-bg)",
  successBorder: "var(--c-success-border)",
  warn: "var(--c-warn)",
  warnBg: "var(--c-warn-bg)",
  warnBorder: "var(--c-warn-border)",
  danger: "var(--c-danger)",
  dangerBg: "var(--c-danger-bg)",
  dangerBorder: "var(--c-danger-border)",
  info: "var(--c-info)",
  infoBg: "var(--c-info-bg)",
  infoBorder: "var(--c-info-border)",
  orange: "var(--c-orange)",
  orangeBg: "var(--c-orange-bg)",

  sidebar: "var(--c-sidebar)",
  sidebarHover: "var(--c-sidebar-hover)",
  sidebarActive: "var(--c-sidebar-active)",
};

const lightTheme = `
  :root, [data-theme="light"] {
    --c-navy: #2563eb;
    --c-navy-dark: #1e40af;
    --c-navy-mid: #3b82f6;
    --c-navy-light: #60a5fa;
    --c-navy-ghost: #eff6ff;
    --c-navy-faint: #f8fafc;
    --c-accent: #3b82f6;
    --c-accent-soft: #bfdbfe;

    --c-ai: #7c3aed;
    --c-ai-bg: #f5f3ff;
    --c-ai-border: #ddd6fe;

    --c-white: #ffffff;
    --c-bg: #f8fafc;
    --c-bg-card: #ffffff;
    --c-text: #1e293b;
    --c-text-mid: #64748b;
    --c-text-light: #94a3b8;
    --c-border: #e2e8f0;
    --c-border-light: #f1f5f9;

    --c-success: #15803d;
    --c-success-mid: #16a34a;
    --c-success-bg: #f0fdf4;
    --c-success-border: #bbf7d0;
    --c-warn: #b45309;
    --c-warn-bg: #fffbeb;
    --c-warn-border: #fde68a;
    --c-danger: #dc2626;
    --c-danger-bg: #fef2f2;
    --c-danger-border: #fecaca;
    --c-info: #0369a1;
    --c-info-bg: #f0f9ff;
    --c-info-border: #bae6fd;
    --c-orange: #ea580c;
    --c-orange-bg: #fff7ed;

    --c-sidebar: #0f172a;
    --c-sidebar-hover: rgba(255,255,255,.08);
    --c-sidebar-active: rgba(255,255,255,.12);
    
    --card-shadow: 0 12px 40px -12px rgba(0,0,0,0.08);
    --card-shadow-hover: 0 16px 50px -12px rgba(0,0,0,0.12);
  }
`;

const darkTheme = `
  [data-theme="dark"] {
    --c-navy: #60a5fa;
    --c-navy-dark: #93c5fd;
    --c-navy-mid: #3b82f6;
    --c-navy-light: #2563eb;
    --c-navy-ghost: rgba(59, 130, 246, 0.15);
    --c-navy-faint: #1e293b;
    --c-accent: #60a5fa;
    --c-accent-soft: rgba(59, 130, 246, 0.2);

    --c-ai: #a78bfa;
    --c-ai-bg: rgba(139, 92, 246, 0.1);
    --c-ai-border: rgba(139, 92, 246, 0.2);

    --c-white: #0f172a;
    --c-bg: #0f172a;
    --c-bg-card: #1e293b;
    --c-text: #f1f5f9;
    --c-text-mid: #94a3b8;
    --c-text-light: #64748b;
    --c-border: #334155;
    --c-border-light: #1e293b;

    --c-success: #4ade80;
    --c-success-mid: #22c55e;
    --c-success-bg: rgba(34, 197, 94, 0.1);
    --c-success-border: rgba(34, 197, 94, 0.2);
    --c-warn: #fbbf24;
    --c-warn-bg: rgba(245, 158, 11, 0.1);
    --c-warn-border: rgba(245, 158, 11, 0.2);
    --c-danger: #f87171;
    --c-danger-bg: rgba(239, 68, 68, 0.1);
    --c-danger-border: rgba(239, 68, 68, 0.2);
    --c-info: #38bdf8;
    --c-info-bg: rgba(14, 165, 233, 0.1);
    --c-info-border: rgba(14, 165, 233, 0.2);
    --c-orange: #fb923c;
    --c-orange-bg: rgba(249, 115, 22, 0.1);

    --c-sidebar: #0f172a;
    --c-sidebar-hover: rgba(255,255,255,.08);
    --c-sidebar-active: rgba(255,255,255,.12);
    
    --card-shadow: 0 12px 40px -12px rgba(0,0,0,0.4);
    --card-shadow-hover: 0 16px 50px -12px rgba(0,0,0,0.5);
  }
`;
export const GS = `
${lightTheme}
${darkTheme}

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

  /* Responsive Utilities */
  @media (max-width: 768px) {
    .hide-on-mobile { display: none !important; }
    .show-on-mobile { display: block !important; }
    .show-flex-on-mobile { display: flex !important; }
    .flex-col-mobile { flex-direction: column !important; }
    .p-mobile { padding: 16px !important; }
    .w-full-mobile { width: 100% !important; }
    .table-responsive { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    
    /* Global scrollbar adjustment for mobile */
    ::-webkit-scrollbar { width: 4px; height: 4px; }
  }
`;