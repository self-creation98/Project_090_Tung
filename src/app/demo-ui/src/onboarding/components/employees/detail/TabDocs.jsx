import { C } from "../../../theme";
import React from "react";
import { FileText, Download, Eye, UploadCloud } from "lucide-react";

export function TabDocs({ emp }) {
    const docs = [
        { id: 1, name: "Hop_dong_lao_dong_signed.pdf", type: "pdf", size: "2.4 MB", date: "10/10/2023" },
        { id: 2, name: "CMND_CCCD_scan.jpg", type: "image", size: "1.1 MB", date: "10/10/2023" },
        { id: 3, name: "Bang_cap_chung_chi.pdf", type: "pdf", size: "4.5 MB", date: "12/10/2023" },
        { id: 4, name: "So_yeu_ly_lich.docx", type: "doc", size: "800 KB", date: "12/10/2023" },
    ];

    return (
        <div style={{ padding: "24px 0" }}>
            {/* Upload Zone */}
            <div style={{ border: "2px dashed #D1D5DB", borderRadius: 12, padding: 40, textAlign: "center", background: C.bg, marginBottom: 32, cursor: "pointer", transition: "border-color 150ms ease" }} onMouseEnter={e => e.currentTarget.style.borderColor = C.navy} onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
                <div style={{ width: 48, height: 48, background: C.navyFaint, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: C.navy }}>
                    <UploadCloud size={24} />
                </div>
                <div style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, color: C.text, marginBottom: 8 }}>Tải lên tài liệu mới</div>
                <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.textMid }}>Kéo thả file vào đây hoặc <span style={{ color: C.navy, fontWeight: 500 }}>chọn file từ máy tính</span></div>
                <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textLight, marginTop: 8 }}>Hỗ trợ: PDF, JPG, PNG, DOCX (Max: 10MB)</div>
            </div>

            <h3 style={{ fontSize: 'calc(18px * var(--text-scale, 1))', fontWeight: 700, color: C.text, marginBottom: 24 }}>Tài liệu đã tải lên ({docs.length})</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {docs.map(doc => (
                    <div key={doc.id} style={{ border: "1px solid #E5E7EB", borderRadius: 12, overflow: "hidden", background: C.bgCard, boxShadow: "0 1px 2px rgba(0,0,0,0.05)", transition: "box-shadow 150ms ease" }} onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 6px -1px rgba(0,0,0,0.1)"} onMouseLeave={e => e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.05)"}>
                        {/* Thumbnail */}
                        <div style={{ height: 140, background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "1px solid #E5E7EB", color: C.textLight }}>
                            <FileText size={48} strokeWidth={1.5} />
                        </div>
                        
                        {/* Info */}
                        <div style={{ padding: 16 }}>
                            <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: 4 }} title={doc.name}>
                                {doc.name}
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginBottom: 16 }}>
                                <span>{doc.date}</span>
                                <span>{doc.size}</span>
                            </div>
                            
                            {/* Actions */}
                            <div style={{ display: "flex", gap: 8 }}>
                                <button style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "6px 0", background: C.bgCard, border: "1px solid #D1D5DB", borderRadius: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500, color: C.text, cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = C.bgCard}>
                                    <Eye size={14} /> Xem
                                </button>
                                <button style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "6px 0", background: C.bgCard, border: "1px solid #D1D5DB", borderRadius: 6, fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 500, color: C.text, cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = C.bgCard}>
                                    <Download size={14} /> Tải
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
