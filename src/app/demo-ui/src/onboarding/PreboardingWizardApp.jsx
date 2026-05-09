import { C } from "./theme";
import React, { useState, useEffect, useRef } from "react";
import { Check, UploadCloud, MapPin, Calendar, Clock, ChevronRight, FileText, X, AlertCircle } from "lucide-react";
import { apiClient } from "./apiClient";
import { ABOUT_YOU_OPTIONS } from "./mockData";

// --- PROGRESS BAR ---
const WizardProgress = ({ currentStep }) => {
    const steps = [1, 2, 3, 4, 5];
    return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 40, width: "100%", maxWidth: 640, margin: "0 auto 40px auto" }}>
            {steps.map((step, idx) => {
                const isCompleted = currentStep > step;
                const isCurrent = currentStep === step;
                return (
                    <React.Fragment key={step}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, position: "relative" }}>
                            <div style={{
                                width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                                background: isCompleted ? "var(--color-primary)" : isCurrent ? C.bgCard : "var(--color-bg-subtle)",
                                border: isCurrent ? "2px solid var(--color-primary)" : isCompleted ? "none" : "1px solid var(--color-border-default)",
                                color: isCompleted ? C.bgCard : isCurrent ? "var(--color-primary)" : "var(--color-text-tertiary)",
                                fontWeight: isCurrent ? 600 : 500, fontSize: 'calc(14px * var(--text-scale, 1))', zIndex: 2
                            }}>
                                {isCompleted ? <Check size={16} strokeWidth={3} /> : step}
                            </div>
                        </div>
                        {idx < steps.length - 1 && (
                            <div style={{
                                flex: 1, height: 2, margin: "0 8px", position: "relative", top: -12,
                                background: isCompleted ? "var(--color-primary)" : "var(--color-border-default)",
                                minWidth: 40
                            }} />
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
};

// --- STEPS ---
const StepWelcome = ({ user, onNext }) => {
    const [loading, setLoading] = useState(false);
    return (
        <div style={{ textAlign: "center", animation: "fadeIn .3s ease" }}>
            <div style={{ width: 80, height: 80, background: "var(--color-primary-soft)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                <span style={{ fontSize: 'calc(40px * var(--text-scale, 1))' }}>👋</span>
            </div>
            <h1 style={{ fontSize: 'calc(32px * var(--text-scale, 1))', fontWeight: 700, color: "var(--color-text-primary)", marginBottom: 12 }}>
                Chào mừng, {user?.full_name?.split(" ").pop() || "bạn"}!
            </h1>
            <p style={{ fontSize: 'calc(16px * var(--text-scale, 1))', color: "var(--color-text-secondary)", marginBottom: 32, lineHeight: 1.6 }}>
                VinGroup rất vui được chào đón bạn vào ngày <strong>{user?.start_date || "sắp tới"}</strong>.<br/>
                Trước khi chính thức bắt đầu, hãy dành khoảng 15-20 phút để hoàn tất một vài thủ tục nhé.
            </p>
            
            <div style={{ textAlign: "left", background: C.bgCard, padding: 24, borderRadius: 12, border: "1px solid var(--color-border-default)", marginBottom: 32 }}>
                <h3 style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, marginBottom: 16 }}>4 bước cần hoàn thành:</h3>
                <ul style={{ padding: 0, margin: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
                    <li style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--color-text-secondary)" }}><Check size={18} color="var(--color-primary)" /> Cập nhật thông tin cá nhân</li>
                    <li style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--color-text-secondary)" }}><Check size={18} color="var(--color-primary)" /> Upload bản sao giấy tờ</li>
                    <li style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--color-text-secondary)" }}><Check size={18} color="var(--color-primary)" /> Xem thông tin ngày đầu tiên</li>
                    <li style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--color-text-secondary)" }}><Check size={18} color="var(--color-primary)" /> Giới thiệu ngắn về bản thân</li>
                </ul>
            </div>

            <button onClick={() => { setLoading(true); setTimeout(onNext, 400); }} disabled={loading} style={{
                background: "var(--color-primary)", color: C.bgCard, padding: "14px 32px", borderRadius: 8, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, margin: "0 auto", transition: "transform .1s"
            }} onMouseDown={e => e.currentTarget.style.transform = "scale(0.98)"} onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}>
                {loading ? "Đang xử lý..." : "Bắt đầu"} <ChevronRight size={18} />
            </button>
        </div>
    );
};

const InputField = ({ label, required, value, onChange, placeholder, error, type="text" }) => (
    <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 6 }}>
            {label} {required && <span style={{ color: "var(--color-danger)" }}>*</span>}
        </label>
        <input 
            type={type} value={value || ""} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            style={{ 
                width: "100%", padding: "12px", borderRadius: 8, border: `1px solid ${error ? "var(--color-danger)" : "var(--color-border-strong)"}`, 
                outline: "none", fontSize: 'calc(14px * var(--text-scale, 1))', background: error ? "var(--color-danger-soft)" : C.bgCard, transition: "all .2s"
            }} 
            onFocus={e => !error && (e.target.style.borderColor = "var(--color-primary)")}
            onBlur={e => !error && (e.target.style.borderColor = "var(--color-border-strong)")}
        />
        {error && <p style={{ color: "var(--color-danger)", fontSize: 'calc(12px * var(--text-scale, 1))', marginTop: 4, margin: "4px 0 0 0" }}>{error}</p>}
    </div>
);

const StepPersonalInfo = ({ data, onChange, onNext }) => {
    const [errors, setErrors] = useState({});
    
    const validate = () => {
        let errs = {};
        if (!data.cmnd || data.cmnd.length < 9) errs.cmnd = "Số CMND/CCCD không hợp lệ";
        if (!data.dob) errs.dob = "Vui lòng chọn ngày sinh";
        if (!data.phone || !/^(0|\+84)[3|5|7|8|9][0-9]{8}$/.test(data.phone)) errs.phone = "Số điện thoại không hợp lệ";
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    return (
        <div style={{ animation: "fadeIn .3s ease", background: C.bgCard, padding: 32, borderRadius: 12, border: "1px solid var(--color-border-default)", boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
            <h2 style={{ fontSize: 'calc(24px * var(--text-scale, 1))', fontWeight: 600, marginBottom: 24 }}>Thông tin cá nhân</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                <InputField label="Số CMND/CCCD" required value={data.cmnd} onChange={v => onChange({...data, cmnd: v})} error={errors.cmnd} placeholder="012345678912" />
                <InputField label="Ngày sinh" type="date" required value={data.dob} onChange={v => onChange({...data, dob: v})} error={errors.dob} />
            </div>
            <InputField label="Số điện thoại" required value={data.phone} onChange={v => onChange({...data, phone: v})} error={errors.phone} placeholder="0901234567" />
            <InputField label="Địa chỉ thường trú" required value={data.address} onChange={v => onChange({...data, address: v})} placeholder="Số nhà, Đường, Phường, Quận, Thành phố" />
            
            <h3 style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, marginTop: 16, marginBottom: 16, paddingTop: 16, borderTop: "1px solid var(--color-border-subtle)" }}>Liên hệ khẩn cấp</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                <InputField label="Họ tên" value={data.emergency_name} onChange={v => onChange({...data, emergency_name: v})} placeholder="Nguyễn Văn A" />
                <InputField label="Quan hệ" value={data.emergency_rel} onChange={v => onChange({...data, emergency_rel: v})} placeholder="Bố/Mẹ/Vợ..." />
                <InputField label="SĐT" value={data.emergency_phone} onChange={v => onChange({...data, emergency_phone: v})} placeholder="090..." />
            </div>

            <h3 style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, marginTop: 16, marginBottom: 16, paddingTop: 16, borderTop: "1px solid var(--color-border-subtle)" }}>Thông tin nhận lương</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <InputField label="Số tài khoản" value={data.bank_acc} onChange={v => onChange({...data, bank_acc: v})} placeholder="123456789" />
                <InputField label="Ngân hàng" value={data.bank_name} onChange={v => onChange({...data, bank_name: v})} placeholder="Vietcombank, Techcombank..." />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
                <button onClick={() => { if(validate()) onNext(); }} style={{ background: "var(--color-primary)", color: C.bgCard, padding: "10px 24px", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, border: "none", cursor: "pointer" }}>
                    Lưu & Tiếp tục
                </button>
            </div>
        </div>
    );
};

const StepDocuments = ({ docs, onUpload, onNext }) => {
    const fileInputRef = useRef(null);
    const [uploadingTarget, setUploadingTarget] = useState(null);

    const missingDocs = docs.filter(d => d.status === "missing");
    const canContinue = missingDocs.filter(d => d.is_mandatory).length === 0;

    const handleFile = (e) => {
        if (!e.target.files[0] || !uploadingTarget) return;
        onUpload(uploadingTarget, e.target.files[0]);
        setUploadingTarget(null);
        e.target.value = "";
    };

    return (
        <div style={{ animation: "fadeIn .3s ease", background: C.bgCard, padding: 32, borderRadius: 12, border: "1px solid var(--color-border-default)", boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
            <h2 style={{ fontSize: 'calc(24px * var(--text-scale, 1))', fontWeight: 600, marginBottom: 8 }}>Upload giấy tờ</h2>
            <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: "var(--color-text-secondary)", marginBottom: 24 }}>Vui lòng tải lên bản chụp/scan rõ nét các giấy tờ sau. Dung lượng tối đa 5MB/file.</p>
            
            <input type="file" ref={fileInputRef} onChange={handleFile} style={{ display: "none" }} accept="image/*,.pdf" />

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {docs.map(doc => (
                    <div key={doc.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px", border: "1px solid var(--color-border-default)", borderRadius: 8, background: "var(--color-bg-page)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                            <div style={{ width: 40, height: 40, borderRadius: 8, background: C.bgCard, border: "1px solid var(--color-border-subtle)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <FileText size={20} color="var(--color-text-tertiary)" />
                            </div>
                            <div>
                                <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, color: "var(--color-text-primary)", margin: 0 }}>
                                    {doc.document_label} {doc.is_mandatory && <span style={{ color: "var(--color-danger)" }}>*</span>}
                                </p>
                                <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: "var(--color-text-tertiary)", margin: "4px 0 0 0" }}>
                                    {doc.status === "verified" ? "Đã duyệt" : doc.status === "uploaded" ? "Đang chờ HR duyệt" : doc.is_mandatory ? "Bắt buộc" : "Có thể bổ sung sau"}
                                </p>
                            </div>
                        </div>
                        
                        {doc.status === "missing" || doc.status === "rejected" ? (
                            <button onClick={() => { setUploadingTarget(doc.id); fileInputRef.current.click(); }} style={{ padding: "8px 16px", background: C.bgCard, border: "1px solid var(--color-border-strong)", borderRadius: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                                <UploadCloud size={16} /> Upload
                            </button>
                        ) : (
                            <div style={{ display: "flex", alignItems: "center", gap: 8, color: doc.status === "verified" ? "var(--color-success)" : "var(--color-warning)", fontWeight: 500, fontSize: 'calc(13px * var(--text-scale, 1))' }}>
                                {doc.status === "verified" ? <Check size={18} /> : <Clock size={18} />}
                                {doc.status === "verified" ? "Hoàn tất" : "Đã tải lên"}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24, borderTop: "1px solid var(--color-border-subtle)", paddingTop: 24 }}>
                <button onClick={onNext} disabled={!canContinue} style={{ background: canContinue ? "var(--color-primary)" : "var(--color-border-strong)", color: C.bgCard, padding: "10px 24px", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, border: "none", cursor: canContinue ? "pointer" : "not-allowed", transition: "all .2s" }}>
                    Tiếp tục
                </button>
            </div>
            {!canContinue && <p style={{ textAlign: "right", fontSize: 'calc(12px * var(--text-scale, 1))', color: "var(--color-danger)", marginTop: 8 }}>Vui lòng upload các giấy tờ bắt buộc (*)</p>}
        </div>
    );
};

const StepFirstDay = ({ user, onNext }) => {
    const [checked, setChecked] = useState(false);
    return (
        <div style={{ animation: "fadeIn .3s ease", background: C.bgCard, padding: 32, borderRadius: 12, border: "1px solid var(--color-border-default)", boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
            <h2 style={{ fontSize: 'calc(24px * var(--text-scale, 1))', fontWeight: 600, marginBottom: 24 }}>Ngày đầu của bạn</h2>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 32, marginBottom: 32 }}>
                <div>
                    <div style={{ marginBottom: 24 }}>
                        <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: "var(--color-text-secondary)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>Thời gian</p>
                        <p style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, margin: "0 0 4px 0" }}>{user?.start_date || "Thứ Hai, 15/05/2026"}</p>
                        <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: "var(--color-text-secondary)", margin: 0 }}>Có mặt lúc: 8:30 AM</p>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: "var(--color-text-secondary)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>Địa điểm</p>
                        <p style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, margin: "0 0 4px 0" }}>Tòa nhà Vincom Center</p>
                        <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: "var(--color-text-secondary)", margin: 0, lineHeight: 1.5 }}>Lễ tân Tầng 12, 72 Lê Thánh Tôn, Quận 1, TP.HCM</p>
                    </div>

                    <div>
                        <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: "var(--color-text-secondary)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>Dress code</p>
                        <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: "var(--color-text-primary)", margin: 0, lineHeight: 1.5 }}>Smart Casual. Khuyến khích mặc áo sơ mi hoặc áo thun có cổ.</p>
                    </div>
                </div>
                <div style={{ background: "var(--color-bg-page)", borderRadius: 8, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--color-border-default)" }}>
                    <MapPin size={40} color="var(--color-text-tertiary)" />
                </div>
            </div>

            <div style={{ background: "var(--color-info-soft)", border: "1px solid var(--color-info-border)", padding: 16, borderRadius: 8, marginBottom: 24 }}>
                <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: "var(--color-info)", margin: 0, fontWeight: 500, display: "flex", alignItems: "center", gap: 8 }}><AlertCircle size={16} /> Mang theo CMND/CCCD bản gốc để đối chiếu khi làm thẻ NV.</p>
            </div>

            <label style={{ display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer", borderTop: "1px solid var(--color-border-subtle)", paddingTop: 24 }}>
                <input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} style={{ width: 18, height: 18, marginTop: 2, accentColor: "var(--color-primary)" }} />
                <span style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: "var(--color-text-primary)", lineHeight: 1.5 }}>Tôi đã đọc và hiểu rõ thông tin ngày đầu tiên đi làm. Nếu có thay đổi tôi sẽ báo lại cho HR.</span>
            </label>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
                <button onClick={onNext} disabled={!checked} style={{ background: checked ? "var(--color-primary)" : "var(--color-border-strong)", color: C.bgCard, padding: "10px 24px", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, border: "none", cursor: checked ? "pointer" : "not-allowed", transition: "all .2s" }}>
                    Tiếp tục
                </button>
            </div>
        </div>
    );
};

const StepAboutYou = ({ data, onChange, onNext, onSkip }) => (
    <div style={{ animation: "fadeIn .3s ease", background: C.bgCard, padding: 32, borderRadius: 12, border: "1px solid var(--color-border-default)", boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
        <h2 style={{ fontSize: 'calc(24px * var(--text-scale, 1))', fontWeight: 600, marginBottom: 8 }}>Giới thiệu bản thân</h2>
        <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: "var(--color-text-secondary)", marginBottom: 24 }}>Thông tin này sẽ được chia sẻ cho team trong ngày đầu để mọi người dễ làm quen với bạn hơn.</p>
        
        <InputField label="Tên thường gọi (Nickname)" value={data.nickname} onChange={v => onChange({...data, nickname: v})} placeholder="Ví dụ: Cún, Tí..." />
        
        <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 8 }}>Sở thích của bạn</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {ABOUT_YOU_OPTIONS.hobbies.map(h => (
                    <button key={h} onClick={() => {
                        const newHobbies = data.hobbies?.includes(h) ? data.hobbies.filter(x => x !== h) : [...(data.hobbies || []), h];
                        onChange({...data, hobbies: newHobbies});
                    }} style={{ 
                        padding: "6px 14px", borderRadius: 20, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500, cursor: "pointer", transition: "all .2s",
                        background: data.hobbies?.includes(h) ? "var(--color-primary)" : "var(--color-bg-page)",
                        color: data.hobbies?.includes(h) ? C.bgCard : "var(--color-text-secondary)",
                        border: data.hobbies?.includes(h) ? "1px solid var(--color-primary)" : "1px solid var(--color-border-default)"
                    }}>{h}</button>
                ))}
            </div>
        </div>

        <InputField label="Món ăn ưa thích / Kiêng kỵ" value={data.food} onChange={v => onChange({...data, food: v})} placeholder="Để team biết khi order đồ ăn trưa nhé" />
        
        <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 8 }}>Một sự thật vui về bạn (Fun fact)</label>
            <textarea value={data.funFact || ""} onChange={e => onChange({...data, funFact: e.target.value})} rows={3} placeholder="Điều gì thú vị về bạn mà ít người biết?" style={{ width: "100%", padding: "12px", borderRadius: 8, border: "1px solid var(--color-border-strong)", outline: "none", fontSize: 'calc(14px * var(--text-scale, 1))', resize: "vertical" }} />
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 24, borderTop: "1px solid var(--color-border-subtle)", paddingTop: 24 }}>
            <button onClick={onSkip} style={{ background: "none", border: "none", color: "var(--color-text-secondary)", fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, cursor: "pointer", textDecoration: "underline" }}>Bỏ qua, làm sau</button>
            <button onClick={onNext} style={{ background: "var(--color-primary)", color: C.bgCard, padding: "10px 24px", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, border: "none", cursor: "pointer" }}>
                Hoàn tất
            </button>
        </div>
    </div>
);

const WizardSuccess = ({ onGoToDashboard }) => (
    <div style={{ textAlign: "center", animation: "fadeIn .3s ease", background: C.bgCard, padding: "48px 32px", borderRadius: 12, border: "1px solid var(--color-border-default)", boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
        <div style={{ width: 80, height: 80, background: "var(--color-success-soft)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
            <Check size={40} color="var(--color-success)" strokeWidth={3} />
        </div>
        <h2 style={{ fontSize: 'calc(28px * var(--text-scale, 1))', fontWeight: 700, color: "var(--color-text-primary)", marginBottom: 12 }}>Tuyệt vời!</h2>
        <p style={{ fontSize: 'calc(16px * var(--text-scale, 1))', color: "var(--color-text-secondary)", marginBottom: 32, lineHeight: 1.6 }}>
            Bạn đã hoàn thành các bước chuẩn bị ban đầu.<br/>
            Còn <strong>3 ngày</strong> nữa là đến ngày đi làm đầu tiên của bạn. Hẹn gặp bạn tại văn phòng nhé!
        </p>
        <button onClick={onGoToDashboard} style={{ background: "var(--color-primary)", color: C.bgCard, padding: "14px 32px", borderRadius: 8, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, transition: "transform .1s" }} onMouseDown={e => e.currentTarget.style.transform = "scale(0.98)"} onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}>
            Khám phá trang nhân viên <ChevronRight size={18} />
        </button>
    </div>
);

const MagicLinkExpired = () => (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-bg-page)" }}>
        <div style={{ textAlign: "center", background: C.bgCard, padding: 40, borderRadius: 12, border: "1px solid var(--color-border-default)", boxShadow: "0 4px 20px rgba(0,0,0,0.03)", maxWidth: 400 }}>
            <AlertCircle size={48} color="var(--color-danger)" style={{ margin: "0 auto 16px" }} />
            <h2 style={{ fontSize: 'calc(20px * var(--text-scale, 1))', fontWeight: 600, marginBottom: 8 }}>Link không hợp lệ</h2>
            <p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: "var(--color-text-secondary)", marginBottom: 24, lineHeight: 1.5 }}>Đường dẫn này đã hết hạn hoặc không tồn tại. Vui lòng liên hệ bộ phận HR để nhận link mới.</p>
            <button onClick={() => window.location.href = "/"} style={{ background: "var(--color-bg-page)", color: "var(--color-text-primary)", padding: "10px 24px", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, border: "1px solid var(--color-border-strong)", cursor: "pointer" }}>Quay lại trang chủ</button>
        </div>
    </div>
);


// --- MAIN APP ---
export default function PreboardingWizardApp({ token }) {
    const [step, setStep] = useState(1);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Form States
    const [personalInfo, setPersonalInfo] = useState({ cmnd: "", dob: "", phone: "", address: "", emergency_name: "", emergency_rel: "", emergency_phone: "", bank_acc: "", bank_name: "" });
    const [aboutYou, setAboutYou] = useState({ nickname: "", hobbies: [], food: "", funFact: "" });
    const [docs, setDocs] = useState([
        { id: "req1", document_type: "cmnd", document_label: "CMND/CCCD 2 mặt", status: "missing", is_mandatory: true },
        { id: "req2", document_type: "photo", document_label: "Ảnh 3x4 (Thẻ nhân viên)", status: "missing", is_mandatory: true },
        { id: "req3", document_type: "degree", document_label: "Bằng cấp/Chứng chỉ cao nhất", status: "missing", is_mandatory: true },
        { id: "req4", document_type: "bhxh", document_label: "Sổ BHXH", status: "missing", is_mandatory: false }
    ]);
    const [isSaving, setIsSaving] = useState(false);
    const [saveTime, setSaveTime] = useState("");

    useEffect(() => {
        if (token === "expired") { setLoading(false); return; }
        (async () => {
            const res = await apiClient.listEmployees();
            if (res.success && res.data?.length > 0) {
                // Giả lập tìm user dựa trên token, ở đây lấy user Test
                const mockUser = res.data.find(e => e.email === "test@gmail.com") || res.data.find(e => e.vai_tro === "nhan_vien_moi") || res.data[0];
                setUser(mockUser);
            }
            setLoading(false);
        })();
    }, [token]);

    const autoSave = () => {
        setIsSaving(true);
        setTimeout(() => {
            setIsSaving(false);
            const d = new Date();
            setSaveTime(`${d.getHours()}:${d.getMinutes() < 10 ? '0' : ''}${d.getMinutes()}`);
        }, 600);
    };

    const handleUploadDoc = (docId, file) => {
        setDocs(p => p.map(d => d.id === docId ? { ...d, status: "uploaded" } : d));
        autoSave();
    };

    const nextStep = () => {
        autoSave();
        setStep(s => s + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const prevStep = () => {
        setStep(s => Math.max(1, s - 1));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading) return <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>Đang tải...</div>;
    if (token === "expired" || !user) return <MagicLinkExpired />;

    return (
        <div style={{ minHeight: "100vh", background: "var(--color-bg-page)", display: "flex", flexDirection: "column" }}>
            {/* Top Bar */}
            <div style={{ height: 64, background: C.bgCard, borderBottom: "1px solid var(--color-border-default)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", position: "sticky", top: 0, zIndex: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 6, background: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ color: C.bgCard, fontWeight: 700 }}>V</span></div>
                    <span style={{ fontWeight: 700, fontSize: 'calc(18px * var(--text-scale, 1))', color: "var(--color-text-primary)", letterSpacing: "-0.5px" }}>VinGroup Onboarding</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: "var(--color-text-secondary)" }}>{user.full_name}</span>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--color-primary-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, color: "var(--color-primary)" }}>
                        {user.full_name?.split(" ").pop()[0]}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, padding: "40px 20px" }}>
                {step < 6 && <WizardProgress currentStep={step} />}
                
                <div style={{ maxWidth: 640, margin: "0 auto" }}>
                    {step === 1 && <StepWelcome user={user} onNext={nextStep} />}
                    {step === 2 && <StepPersonalInfo data={personalInfo} onChange={d => { setPersonalInfo(d); autoSave(); }} onNext={nextStep} />}
                    {step === 3 && <StepDocuments docs={docs} onUpload={handleUploadDoc} onNext={nextStep} />}
                    {step === 4 && <StepFirstDay user={user} onNext={nextStep} />}
                    {step === 5 && <StepAboutYou data={aboutYou} onChange={d => { setAboutYou(d); autoSave(); }} onNext={nextStep} onSkip={nextStep} />}
                    {step === 6 && <WizardSuccess onGoToDashboard={() => window.location.href = "/home"} />}
                </div>
            </div>

            {/* Bottom Action Bar (Fixed) */}
            {step > 1 && step < 6 && (
                <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: C.bgCard, borderTop: "1px solid var(--color-border-default)", padding: "16px 24px", display: "flex", justifyContent: "center", zIndex: 10 }}>
                    <div style={{ width: "100%", maxWidth: 640, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <button onClick={prevStep} style={{ background: "none", border: "none", color: "var(--color-text-secondary)", fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                            ← Quay lại
                        </button>
                        <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: "var(--color-text-tertiary)", opacity: saveTime ? 1 : 0, transition: "opacity .3s" }}>
                            {isSaving ? "Đang lưu..." : `✓ Đã lưu tự động lúc ${saveTime}`}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
