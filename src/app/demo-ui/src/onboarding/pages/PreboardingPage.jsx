import { useEffect, useRef, useState, useMemo } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Avatar, Badge, Btn, Card, Field, InfoBox, Modal, CustomSelect } from "../components/common";
import { roleIs } from "../utils/role";
import { CheckCircle2, Circle, Clock, AlertCircle, UploadCloud, MoreHorizontal, Filter, SlidersHorizontal, Search, FileText, Info } from "lucide-react";

const SEED_DOCS = [
    { id: "d1", document_type: "cmnd_front", document_label: "CMND/CCCD mặt trước", status: "verified", uploaded_at: "2 ngày trước", size: "234KB", is_mandatory: true },
    { id: "d2", document_type: "cmnd_back", document_label: "CMND/CCCD mặt sau", status: "verified", uploaded_at: "2 ngày trước", size: "198KB", is_mandatory: true },
    { id: "d3", document_type: "bang_cap", document_label: "Bằng cấp cao nhất", status: "uploaded", uploaded_at: "Hôm qua", size: "1.2MB", is_mandatory: true },
    { id: "d4", document_type: "cv", document_label: "Sơ yếu lý lịch (Bản gốc)", status: "missing", is_mandatory: true, deadline: "Hôm nay" },
    { id: "d5", document_type: "so_tai_khoan", document_label: "Số tài khoản ngân hàng", status: "missing", is_mandatory: false, deadline: "Tùy chọn" }
];

export const PreboardingPage = ({ user, toast }) => {
    const isHR = roleIs(user, "hr_admin");
    const isNewHire = roleIs(user, "nhan_vien_moi");
    const [employees, setEmployees] = useState([]);
    const [selectedEmp, setSelectedEmp] = useState(null);
    const [docs, setDocs] = useState([]);
    const [rejectModal, setRejectModal] = useState(null);
    const [rejectReason, setRejectReason] = useState("");
    const [actionLoading, setActionLoading] = useState({});
    const [loadingPage, setLoadingPage] = useState(true);
    const [filter, setFilter] = useState("all");
    const fileRefs = useRef({});

    useEffect(() => {
        (async () => {
            setLoadingPage(true);

            if (isNewHire) {
                // Tối ưu hóa: Nhân viên mới KHÔNG CẦN gọi listEmployees toàn công ty
                const myEmp = {
                    id: user?.id || "u_1",
                    full_name: user?.full_name || "Nguyễn Văn Test",
                    email: user?.email,
                    department: "Engineering",
                    role: "Software Engineer"
                };
                setSelectedEmp(myEmp);
                const docRes = await apiClient.getPreboarding(myEmp.id);
                if (docRes.success && docRes.data?.documents?.length > 0) {
                    setDocs(docRes.data.documents);
                } else {
                    setDocs(SEED_DOCS); // Force Seed Data for Demo Day
                }
            } else {
                // HR Admin / Quan ly: Buộc phải tải danh sách nhân viên
                const empRes = await apiClient.listEmployees();
                if (empRes.success) {
                    const allEmps = empRes.data || [];
                    setEmployees(allEmps);

                    if (allEmps.length > 0) {
                        const defaultEmp = allEmps[0];
                        setSelectedEmp(defaultEmp);
                        const docRes = await apiClient.getPreboarding(defaultEmp.id);
                        if (docRes.success && docRes.data?.documents?.length > 0) {
                            setDocs(docRes.data.documents);
                        } else {
                            setDocs(SEED_DOCS);
                        }
                    }
                }
            }

            setLoadingPage(false);
        })();
    }, [isNewHire, user?.email, user?.full_name, user?.id]);

    const handleEmpChange = async empId => {
        const emp = employees.find(m => m.id === empId);
        if (!emp) return;
        setSelectedEmp(emp);
        const docRes = await apiClient.getPreboarding(emp.id);
        if (docRes.success && docRes.data?.documents?.length > 0) {
            setDocs(docRes.data.documents);
        } else {
            setDocs(SEED_DOCS);
        }
    };

    const verify = async doc => {
        setActionLoading(p => ({ ...p, [doc.id]: "verifying" }));
        if (!doc.id.startsWith("d")) {
            await apiClient.verifyDoc(selectedEmp.id, doc.id, user.id);
        } else {
            await new Promise(r => setTimeout(r, 500)); // Mock network
        }
        setActionLoading(p => ({ ...p, [doc.id]: null }));
        setDocs(p => p.map(d => d.id === doc.id ? { ...d, status: "verified" } : d));
        toast(`✅ Đã xác nhận hợp lệ: ${doc.document_label}`, "success");
    };

    const reject = async () => {
        const doc = docs.find(d => d.id === rejectModal);
        setActionLoading(p => ({ ...p, [rejectModal]: "rejecting" }));
        if (!doc.id.startsWith("d")) {
            await apiClient.rejectDoc(selectedEmp.id, rejectModal, rejectReason);
        } else {
            await new Promise(r => setTimeout(r, 500)); // Mock network
        }
        setActionLoading(p => ({ ...p, [rejectModal]: null }));
        setDocs(p => p.map(d => d.id === rejectModal ? { ...d, status: "rejected", rejected_reason: rejectReason } : d));
        setRejectModal(null);
        setRejectReason("");
        toast(`Đã từ chối — nhân viên sẽ được yêu cầu nộp lại: ${doc?.document_label}`, "warn");
    };

    const handleUpload = async (docId, e) => {
        const file = e.target.files[0];
        if (!file) return;
        const doc = docs.find(d => d.id === docId);
        if (!doc) return;
        setActionLoading(p => ({ ...p, [docId]: "uploading" }));
        try {
            if (!doc.id.startsWith("d")) {
                const res = await apiClient.uploadPreboarding(selectedEmp.id, doc.document_type, file);
                setActionLoading(p => ({ ...p, [docId]: null }));
                if (res.success) {
                    toast(`✅ Upload thành công: ${file.name}`, "success");
                    const docRes = await apiClient.getPreboarding(selectedEmp.id);
                    if (docRes.success && docRes.data?.documents?.length > 0) {
                        setDocs(docRes.data.documents);
                    }
                } else {
                    toast(res.error || `Upload thất bại: ${file.name}`, "error");
                }
            } else {
                // Mock upload for seed data
                await new Promise(r => setTimeout(r, 1000));
                setActionLoading(p => ({ ...p, [docId]: null }));
                setDocs(p => p.map(d => d.id === docId ? { ...d, status: "uploaded", uploaded_at: "Vừa xong", size: (file.size / 1024).toFixed(0) + "KB", filename: file.name } : d));
                toast(`✅ Upload thành công: ${file.name}`, "success");
            }
        } catch (err) {
            setActionLoading(p => ({ ...p, [docId]: null }));
            console.error("Upload failed:", err);
            toast("Không thể upload — kiểm tra kết nối", "error");
        }
    };

    const total = docs.length;
    const verified = docs.filter(d => d.status === "verified").length;
    const uploaded = docs.filter(d => d.status === "uploaded").length;
    const missing = docs.filter(d => d.status === "missing" || d.status === "rejected").length;
    const pct = total > 0 ? Math.round((verified / total) * 100) : 0;

    // Filter logic
    const filteredDocs = useMemo(() => {
        if (filter === "all") return docs;
        if (filter === "verified") return docs.filter(i => i.status === "verified");
        if (filter === "uploaded") return docs.filter(i => i.status === "uploaded");
        if (filter === "missing") return docs.filter(i => i.status === "missing" || i.status === "rejected");
        return docs;
    }, [docs, filter]);

    const grouped = filteredDocs.reduce((a, doc) => {
        const k = (doc.status === "missing" || doc.status === "rejected") ? "CẦN NỘP" : "GIẤY TỜ ĐÃ NỘP";
        if (!a[k]) a[k] = [];
        a[k].push(doc);
        return a;
    }, {});

    const docIcons = { cmnd: "🪪", cmnd_front: "🪪", cmnd_back: "🪪", photo_3x4: "🖼", so_bhxh: "📘", bang_cap: "🎓", so_tai_khoan: "🏦", cv: "📄" };

    if (loadingPage || !selectedEmp) return <div style={{ padding: 60, textAlign: "center", color: C.textLight }}>Đang tải giấy tờ...</div>;

    return (
        <div className="main-content" style={{ animation: "fadeIn .2s ease", flex: 1, padding: "12px 32px 24px 32px" }}>

            {/* HEADER ZONE */}
            <div style={{ paddingBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
                    <div>
                        <h2 style={{ fontSize: 'calc(28px * var(--text-scale, 1))', fontWeight: 800, color: C.text, letterSpacing: "-0.03em", display: "flex", alignItems: "center", gap: 10 }}>
                            Hồ sơ giấy tờ
                            {isNewHire && (
                                <div style={{ position: "relative", display: "inline-block", cursor: "pointer" }} className="group">
                                    <Info size={16} color={C.textLight} />
                                    <div className="tooltip" style={{ position: "absolute", bottom: "100%", left: "50%", transform: "translateX(-50%)", marginBottom: 8, background: C.text, color: C.bgCard, padding: "6px 12px", borderRadius: 6, fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 500, width: 220, textAlign: "center", display: "none", zIndex: 10 }}>
                                        Bạn chỉ có thể tải lên giấy tờ của chính mình. Việc xác nhận sẽ do HR thực hiện.
                                    </div>
                                </div>
                            )}
                        </h2>
                        {isNewHire ? (
                            <p style={{ color: C.textMid, fontSize: 'calc(14px * var(--text-scale, 1))', marginTop: 6, display: "flex", alignItems: "center", gap: 6 }}>
                                Bạn đã nộp <strong>{verified + uploaded}/{total} giấy tờ</strong>
                                <span style={{ color: C.border }}>|</span>
                                Còn <strong style={{ color: "#ef4444" }}>{missing} cần nộp</strong>
                            </p>
                        ) : (
                            <div style={{ marginTop: 10 }}>
                                <label style={{ display: "block", fontSize: 'calc(11px * var(--text-scale, 1))', fontWeight: 700, color: C.textLight, marginBottom: 4, textTransform: "uppercase" }}>Nhân viên</label>
                                <CustomSelect
                                    value={selectedEmp?.id}
                                    onChange={handleEmpChange}
                                    options={employees.map(emp => ({ value: emp.id, label: emp.full_name, sublabel: emp.department }))}
                                    width={250}
                                    placeholder="Chọn nhân viên..."
                                />
                            </div>
                        )}
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                        <button style={{ padding: "10px 18px", borderRadius: 8, border: "none", background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)", color: C.bgCard, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 700, display: "flex", alignItems: "center", gap: 8, cursor: "pointer", boxShadow: "0 4px 12px rgba(124, 124, 247, 0.25)" }}>
                            <UploadCloud size={18} /> Upload giấy tờ
                        </button>
                    </div>
                </div>
            </div>

            {isHR && uploaded > 0 && <div style={{ marginBottom: 24 }}><InfoBox type="info"><strong>{uploaded} giấy tờ đang chờ HR xác nhận.</strong> Kiểm tra kỹ trước khi duyệt — sau khi duyệt nhân viên sẽ nhận thông báo.</InfoBox></div>}

            {/* PROGRESS ZONE */}
            <Card style={{ marginBottom: 24, padding: "20px 24px", display: "flex", alignItems: "center", gap: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.02)" }}>
                <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 700, color: C.textMid, textTransform: "uppercase", letterSpacing: 0.5 }}>HOÀN CHỈNH HỒ SƠ</span>
                        <span style={{ fontSize: 'calc(18px * var(--text-scale, 1))', fontWeight: 800, color: pct > 0 ? "transparent" : C.textMid, background: pct > 0 ? "linear-gradient(135deg, #10b981 0%, #34d399 100%)" : "none", WebkitBackgroundClip: pct > 0 ? "text" : "none", lineHeight: 1 }}>
                            {pct}%
                        </span>
                    </div>
                    <div style={{ height: 10, background: C.borderLight, borderRadius: 10, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: "linear-gradient(90deg, #10b981, #34d399)", borderRadius: 10, transition: "width .5s ease" }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                        <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, fontWeight: 500 }}>{verified} giấy tờ hợp lệ</span>
                        <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, fontWeight: 500 }}>Còn {missing} cần nộp</span>
                    </div>
                </div>
            </Card>

            {/* FILTER ZONE */}
            <div style={{ display: "flex", gap: 10, marginBottom: 32, overflowX: "auto", paddingBottom: 4 }}>
                {[
                    { id: "all", label: "Tất cả", count: total },
                    { id: "verified", label: "Hợp lệ", count: verified },
                    { id: "uploaded", label: "Chờ duyệt", count: uploaded },
                    { id: "missing", label: "Cần nộp", count: missing },
                ].map(f => (
                    <button
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                        style={{
                            padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer",
                            display: "flex", alignItems: "center", gap: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 600,
                            background: filter === f.id ? "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)" : C.borderLight,
                            color: filter === f.id ? C.bgCard : C.textMid,
                            transition: "all .15s"
                        }}
                    >
                        {f.label}
                        <span style={{ background: filter === f.id ? "rgba(255,255,255,0.2)" : C.bgCard, padding: "2px 8px", borderRadius: 12, fontSize: 'calc(11px * var(--text-scale, 1))', color: filter === f.id ? C.bgCard : C.textMid }}>{f.count}</span>
                    </button>
                ))}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .group:hover .tooltip { display: block !important; }
            `}} />

            {/* ITEMS ZONE */}
            {["CẦN NỘP", "GIẤY TỜ ĐÃ NỘP"].map((groupName) => {
                const groupItems = grouped[groupName] || [];
                if (groupItems.length === 0) return null;

                return (
                    <div key={groupName} style={{ marginBottom: 32 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                            <h4 style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.text, fontWeight: 800, letterSpacing: 0.5 }}>
                                {groupName}
                                <span style={{ color: C.textMid, fontWeight: 600, marginLeft: 6 }}>({groupItems.length})</span>
                            </h4>
                            <div style={{ flex: 1, height: 2, background: C.border }} />
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {groupItems.map(doc => {
                                const isVerified = doc.status === "verified";
                                const isUploaded = doc.status === "uploaded";
                                const isMissing = doc.status === "missing";
                                const isRejected = doc.status === "rejected";
                                const isLoading = actionLoading[doc.id];

                                return (
                                    <div
                                        key={doc.id}
                                        style={{
                                            display: "flex", alignItems: "center", gap: 16, padding: "14px 20px",
                                            background: isVerified ? C.bg : C.bgCard,
                                            border: "1px solid",
                                            borderColor: isVerified ? C.border : (isMissing || isRejected) ? "#fecaca" : C.border,
                                            borderRadius: 12, transition: "all .15s",
                                            boxShadow: isVerified ? "none" : "0 1px 3px rgba(0,0,0,0.02)"
                                        }}
                                        onMouseEnter={e => { if (!isVerified) { e.currentTarget.style.borderColor = "#7C7CF7"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(124,124,247,0.08)"; } }}
                                        onMouseLeave={e => { if (!isVerified) { e.currentTarget.style.borderColor = (isMissing || isRejected) ? "#fecaca" : C.border; e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.02)"; } }}
                                    >
                                        <div style={{ cursor: "default" }}>
                                            {isVerified ? (
                                                <CheckCircle2 size={24} className="text-green-500" />
                                            ) : isUploaded ? (
                                                <Clock size={24} className="text-amber-500" />
                                            ) : isRejected ? (
                                                <AlertCircle size={24} className="text-red-500" />
                                            ) : (
                                                <Circle size={24} className="text-slate-300" />
                                            )}
                                        </div>

                                        <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "flex-start", gap: 12 }}>
                                            <span style={{ fontSize: 'calc(16px * var(--text-scale, 1))', flexShrink: 0, opacity: isVerified ? 0.5 : 1, marginTop: 2 }}>{docIcons[doc.document_type] || "📄"}</span>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                    <p style={{
                                                        fontWeight: 600, fontSize: 'calc(14px * var(--text-scale, 1))',
                                                        color: isVerified ? C.textLight : C.text,
                                                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                                                    }}>
                                                        {doc.document_label || doc.document_type}
                                                    </p>
                                                    {isVerified && <span style={{ fontSize: 'calc(10px * var(--text-scale, 1))', fontWeight: 700, padding: "2px 8px", borderRadius: 12, background: "#dcfce7", color: "#15803d", flexShrink: 0 }}>Hợp lệ</span>}
                                                    {isUploaded && <span style={{ fontSize: 'calc(10px * var(--text-scale, 1))', fontWeight: 700, padding: "2px 8px", borderRadius: 12, background: "#fef3c7", color: "#b45309", flexShrink: 0 }}>Chờ duyệt</span>}
                                                </div>
                                                <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 6, flexWrap: "wrap" }}>
                                                    {doc.is_mandatory && <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, fontWeight: 600 }}>Bắt buộc</span>}
                                                    {!doc.is_mandatory && doc.is_mandatory !== undefined && <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textLight, fontWeight: 500 }}>Tùy chọn</span>}

                                                    {doc.uploaded_at && (
                                                        <>
                                                            <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.border }}>•</span>
                                                            <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>Nộp {doc.uploaded_at.toLowerCase()}</span>
                                                            {doc.size && <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textLight }}>({doc.size})</span>}
                                                            {doc.filename && <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>📎 {doc.filename}</span>}
                                                        </>
                                                    )}

                                                    {!isVerified && !isUploaded && doc.deadline && (
                                                        <>
                                                            <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.border }}>•</span>
                                                            <span style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: doc.deadline === "Hôm nay" ? "#ef4444" : C.textMid, fontWeight: doc.deadline === "Hôm nay" ? 600 : 400 }}>Hạn nộp: {doc.deadline}</span>
                                                        </>
                                                    )}
                                                </div>
                                                {isRejected && doc.rejected_reason && (
                                                    <div style={{ marginTop: 6, background: C.dangerBg, border: "1px solid #fecaca", borderRadius: 6, padding: "6px 10px", fontSize: 'calc(12px * var(--text-scale, 1))', color: "#ef4444" }}>
                                                        <strong>⚠️ HR từ chối:</strong> {doc.rejected_reason}
                                                    </div>
                                                )}
                                                {isUploaded && isHR && (
                                                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                                                        <Btn size="sm" variant="success" loading={isLoading === "verifying"} onClick={() => verify(doc)}>✓ Xác nhận</Btn>
                                                        <Btn size="sm" variant="danger" loading={isLoading === "rejecting"} onClick={() => { setRejectModal(doc.id); setRejectReason(""); }}>✕ Từ chối</Btn>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                            {isNewHire && (isMissing || isRejected) && (
                                                <>
                                                    <input ref={el => fileRefs.current[doc.id] = el} type="file" onChange={e => handleUpload(doc.id, e)} style={{ display: "none" }} accept=".jpg,.jpeg,.png,.pdf" />
                                                    <button onClick={() => fileRefs.current[doc.id]?.click()} style={{ background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)", border: "none", padding: "6px 14px", borderRadius: 6, color: C.bgCard, fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 700, cursor: "pointer", boxShadow: "0 2px 8px rgba(124, 124, 247, 0.2)" }}>
                                                        {isLoading === "uploading" ? "Đang tải..." : "+ Upload ngay"}
                                                    </button>
                                                </>
                                            )}
                                            {(isVerified || isUploaded) && (
                                                <button style={{ background: "none", border: "none", cursor: "pointer", color: C.textLight, display: "flex", padding: 4 }}>
                                                    <MoreHorizontal size={20} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}

            {rejectModal && (
                <Modal title="Từ chối giấy tờ" onClose={() => setRejectModal(null)}>
                    <InfoBox type="warn">Nhân viên sẽ nhận thông báo và được yêu cầu nộp lại. Vui lòng ghi rõ lý do.</InfoBox>
                    <div style={{ height: 14 }} />
                    <Field label="Lý do từ chối" required>
                        <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3} style={{ resize: "vertical", width: "100%", padding: 10, borderRadius: 8, border: `1px solid ${C.border}`, outline: "none", fontFamily: "inherit" }} placeholder="Ví dụ: Ảnh bị mờ, vui lòng chụp lại rõ hơn..." />
                    </Field>
                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
                        <Btn variant="ghost" onClick={() => setRejectModal(null)}>Hủy</Btn>
                        <Btn variant="danger" onClick={reject} disabled={!rejectReason.trim()}>Xác nhận từ chối</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
};