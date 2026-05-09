import { useEffect, useState, useRef } from "react";
import { C } from "../theme";

export const Spinner = ({ size = 16 }) => (
    <div className="border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0"
        style={{ width: size, height: size }} />
);

export const Badge = ({ color = "navy", size = "sm", children }) => {
    const map = {
        navy: "bg-blue-50 text-blue-700",
        green: "bg-emerald-50 text-emerald-700",
        orange: "bg-amber-50 text-amber-700",
        red: "bg-red-50 text-red-700",
        blue: "bg-sky-50 text-sky-700",
        gray: "bg-slate-100 text-slate-600",
        yellow: "bg-amber-50 text-amber-700",
    };
    const cls = map[color] || map.navy;
    const sizeClass = size === "xs" ? "text-[10px] px-1.5 py-px" : "text-[12px] px-[10px] py-[4px]";
    return (
        <span className={`${cls} ${sizeClass} font-semibold rounded-[6px] whitespace-nowrap inline-block`}>
            {children}
        </span>
    );
};

export const Btn = ({ children, onClick, variant = "primary", size = "md", loading, disabled, icon, style: sx = {}, ...rest }) => {
    const sizeMap = {
        xs: "px-2.5 py-1 text-xs gap-1",
        sm: "px-3 py-1.5 text-[13px] gap-1.5",
        md: "px-4 py-2 text-sm gap-2",
        lg: "px-5 py-2.5 text-[15px] gap-2",
    };
    const variantMap = {
        primary: "bg-blue-600 text-white border-transparent hover:bg-blue-700 active:bg-blue-800 shadow-sm",
        secondary: "bg-blue-50 text-blue-700 border-transparent hover:bg-blue-100",
        ghost: "bg-transparent text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-700",
        danger: "bg-red-50 text-red-700 border-red-200 hover:bg-red-100",
        success: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
        warning: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100",
        info: "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100",
    };
    const base = "inline-flex items-center justify-center font-semibold rounded-lg border transition-all duration-150 shrink-0";
    const disabledClass = disabled || loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer";
    return (
        <button onClick={onClick} disabled={disabled || loading} {...rest}
            className={`${base} ${sizeMap[size] || sizeMap.md} ${variantMap[variant] || variantMap.primary} ${disabledClass}`}
            style={sx}>
            {loading ? <Spinner size={14} /> : icon && <span className="text-sm">{icon}</span>}
            {children}
        </button>
    );
};

export const Card = ({ children, style: sx = {}, onClick, ...rest }) => (
    <div onClick={onClick} {...rest}
        className={`rounded-[20px] p-5 animate-[fadeIn_.2s_ease] ${onClick ? "cursor-pointer transition-shadow" : ""}`}
        style={{ background: C.bgCard, border: `1px solid ${C.border}`, boxShadow: onClick ? "var(--card-shadow-hover)" : "var(--card-shadow)", ...sx }}>
        {children}
    </div>
);

export const Modal = ({ title, onClose, children, width = 520, hideDefaultHeader = false }) => (
    <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-[2000] p-4 backdrop-blur-[2px]">
        <div className="bg-white rounded-xl w-full max-h-[88vh] overflow-auto shadow-xl animate-[fadeIn_.18s_ease]"
            style={{ maxWidth: width }}>
            {!hideDefaultHeader && (
                <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white z-10">
                    <h3 className="text-[15px] font-bold text-slate-900">{title}</h3>
                    <button onClick={onClose} className="bg-transparent border-none text-xl text-slate-400 cursor-pointer leading-none px-1 hover:text-slate-600 transition-colors">×</button>
                </div>
            )}
            <div className="px-5 py-4">{children}</div>
        </div>
    </div>
);

export const Field = ({ label, required, children, hint }) => (
    <div className="mb-3.5">
        <label className="block text-xs font-semibold text-slate-500 mb-1.5 tracking-wide uppercase">
            {label}{required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {children}
        {hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
    </div>
);

export const Avatar = ({ name, size = 34 }) => {
    const palettes = [
        { bg: "#C7D2FE", color: "#4338CA" },
        { bg: "#FBCFE8", color: "#BE185D" },
        { bg: "#BBF7D0", color: "#15803D" },
        { bg: "#FED7AA", color: "#C2410C" },
        { bg: "#FEF3C7", color: "#A16207" },
        { bg: "#DDD6FE", color: "#6D28D9" },
        { bg: "#BFDBFE", color: "#1D4ED8" },
        { bg: "#FECACA", color: "#B91C1C" },
    ];
    let hash = 0;
    for (let i = 0; i < (name || "").length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    const { bg, color } = palettes[Math.abs(hash) % palettes.length];

    const initials = (name || "?").split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
    return (
        <div className="rounded-full flex items-center justify-center font-bold shrink-0 border border-black/5"
            style={{ width: size, height: size, background: bg, color: color, fontSize: size * 0.4 }}>
            {initials}
        </div>
    );
};

export const Toast = ({ message, type = "success", onClose }) => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { const timeout = setTimeout(onClose, 3500); return () => clearTimeout(timeout); }, []);
    const colors = {
        success: "bg-emerald-50 text-emerald-700 border-emerald-200",
        error: "bg-red-50 text-red-700 border-red-200",
        info: "bg-sky-50 text-sky-700 border-sky-200",
        warn: "bg-amber-50 text-amber-700 border-amber-200",
    };
    const icons = { success: "✓", error: "✕", info: "ℹ", warn: "⚠" };
    return (
        <div className={`fixed top-5 right-5 z-[9999] ${colors[type] || colors.info} border rounded-lg px-4 py-3 max-w-[340px] flex gap-2.5 items-start shadow-lg animate-[fadeIn_.2s_ease]`}>
            <span className="font-extrabold text-[15px] shrink-0">{icons[type]}</span>
            <p className="text-[13px] font-semibold leading-relaxed">{message}</p>
            <button onClick={onClose} className="bg-transparent border-none cursor-pointer text-base ml-auto opacity-60 shrink-0 hover:opacity-100 transition-opacity">×</button>
        </div>
    );
};

export const InfoBox = ({ type = "info", children }) => {
    const colors = {
        info: "bg-sky-50 text-sky-700 border-sky-200",
        warn: "bg-amber-50 text-amber-700 border-amber-200",
        success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
    const icons = { info: "ℹ️", warn: "⚠️", success: "✅" };
    return (
        <div className={`${colors[type]} border rounded-lg px-3.5 py-2.5 text-[13px] leading-relaxed flex gap-2`}>
            <span className="shrink-0">{icons[type]}</span>
            <div>{children}</div>
        </div>
    );
};

export const CustomSelect = ({ value, onChange, options, placeholder = "Select...", width = "100%", minWidth = 200 }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    const selected = options.find(o => o.value === value);

    useEffect(() => {
        const handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    return (
        <div className="relative" style={{ width, minWidth }} ref={ref}>
            <div
                className={`bg-white border rounded-[6px] px-[10px] py-[6px] text-[13px] font-medium text-slate-700 cursor-pointer flex justify-between items-center transition-all select-none ${open ? 'border-blue-500 shadow-[0_0_0_2px_rgba(59,130,246,0.15)]' : 'border-[#e2e8f0] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-blue-400'}`}
                onClick={() => setOpen(!open)}
            >
                <span className="truncate pr-2">{selected ? selected.label : placeholder}</span>
                <svg className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
            {open && (
                <div className="absolute top-full left-0 mt-1.5 w-full min-w-[100%] max-h-[300px] overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-[0_10px_25px_rgba(0,0,0,0.08)] z-50 animate-[fadeIn_.15s_ease] py-1">
                    {options.length === 0 ? (
                        <div className="px-3 py-3 text-[13px] text-slate-400 text-center">Không có dữ liệu</div>
                    ) : options.map(opt => (
                        <div
                            key={opt.value}
                            className={`px-3 py-2 text-[13px] cursor-pointer transition-colors border-b border-slate-50 last:border-0 flex items-center justify-between ${value === opt.value ? 'bg-blue-50/70 text-blue-800' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                            onClick={() => { onChange(opt.value); setOpen(false); }}
                        >
                            <div className="min-w-0 pr-3">
                                <div className={`truncate ${value === opt.value ? 'font-semibold' : 'font-medium'}`}>{opt.label}</div>
                                {opt.sublabel && <div className={`text-[11px] truncate mt-0.5 ${value === opt.value ? 'text-blue-600/80 font-medium' : 'text-slate-400 font-normal'}`}>{opt.sublabel}</div>}
                            </div>
                            {value === opt.value && <svg className="w-4 h-4 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};