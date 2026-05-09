import { useCallback, useEffect, useRef, useState } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Badge, Btn, Card, Field, InfoBox, Modal, Spinner, CustomSelect } from "../components/common";

export const KnowledgeBasePage = ({ toast }) => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [reindexing, setReindexing] = useState(false);
    const [category, setCategory] = useState("general");
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    const CATEGORIES = [{ value: "general", label: "Chung" }, { value: "onboarding", label: "Onboarding" }, { value: "policy", label: "Chính sách" }, { value: "it", label: "IT / Công nghệ" }, { value: "training", label: "Đào tạo" }, { value: "compliance", label: "Compliance" }];

    const fetchDocuments = useCallback(async () => {
        setLoading(true);
        const res = await apiClient.listDocuments();
        if (res.success) {
            setDocuments(res.data || []);
        } else {
            setDocuments([]);
            toast("Không thể kết nối backend — hiển thị dữ liệu trống", "warn");
        }
        setLoading(false);
    }, [toast]);

    useEffect(() => { fetchDocuments(); }, [fetchDocuments]);

    const handleUploadFiles = async files => {
        if (!files || files.length === 0) return;
        const allowed = ["md", "pdf", "docx", "txt", "json"];
        const validFiles = [];
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const ext = file.name.split(".").pop().toLowerCase();
            if (!allowed.includes(ext)) { toast(`Định dạng .${ext} không được hỗ trợ. Bỏ qua file ${file.name}.`, "error"); continue; }
            if (file.size > 10 * 1024 * 1024) { toast(`File ${file.name} quá lớn (>10MB). Bỏ qua.`, "error"); continue; }
            validFiles.push(file);
        }
        
        if (validFiles.length === 0) return;
        
        setUploading(true);
        let successCount = 0;
        
        for (const file of validFiles) {
            const res = await apiClient.uploadDocumentFile(file, category);
            if (res.success) { 
                toast(`✅ Đã upload: ${file.name}`, "success"); 
                successCount++; 
            } else { 
                toast(`❌ Upload thất bại (${file.name}): ${res.error || "Lỗi"}`, "error"); 
            }
        }
        
        setUploading(false);
        if (successCount > 0) fetchDocuments();
    };

    const handleDelete = async docId => {
        const res = await apiClient.deleteDocument(docId);
        setDeleteConfirm(null);
        if (res.success) { toast("🗑 Đã xóa tài liệu", "success"); setDocuments(p => p.filter(d => d.id !== docId)); } else { toast(`Xóa thất bại: ${res.error || "Lỗi"}`, "error"); }
    };

    const handleReindex = async () => {
        setReindexing(true);
        const res = await apiClient.reindexDocuments();
        setReindexing(false);
        if (res.success) toast(`🔄 Re-index hoàn tất: ${res.data?.count || 0} documents`, "success");
        else toast(`Re-index thất bại: ${res.error || "Lỗi"}`, "error");
    };

    const onDrop = e => { e.preventDefault(); setDragOver(false); if (e.dataTransfer?.files) handleUploadFiles(e.dataTransfer.files); };
    const onFileChange = e => { if (e.target.files) handleUploadFiles(e.target.files); e.target.value = ""; };
    const catLabel = v => CATEGORIES.find(c => c.value === v)?.label || v;

    return (
        <div style={{ animation: "fadeIn .2s ease" }}>
            <div style={{ padding: "24px 0 18px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div><h2 style={{ fontSize: 'calc(22px * var(--text-scale, 1))', fontWeight: 800 }}>📚 Cơ sở tri thức — Tài liệu chính sách</h2><p style={{ color: C.textMid, fontSize: 'calc(13px * var(--text-scale, 1))', marginTop: 3 }}>Tải tài liệu chính sách để AI Chatbot sử dụng khi trả lời nhân viên. Hỗ trợ .md, .pdf, .docx, .txt.</p></div>
                <div style={{ display: "flex", gap: 8 }}><Btn variant="ghost" onClick={handleReindex} loading={reindexing} icon="🔄" size="sm">Re-index</Btn><Btn onClick={fetchDocuments} variant="secondary" icon="↻" size="sm">Làm mới</Btn></div>
            </div>

            <Card style={{ marginBottom: 20, padding: "24px 22px" }}>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 14, marginBottom: 16, flexWrap: "wrap" }}><Field label="Danh mục tài liệu"><CustomSelect value={category} onChange={setCategory} options={CATEGORIES} width={200} /></Field></div>
                <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={onDrop} onClick={() => !uploading && fileInputRef.current?.click()} style={{ border: `2px dashed ${dragOver ? C.navy : C.border}`, borderRadius: 12, padding: "36px 24px", textAlign: "center", cursor: uploading ? "wait" : "pointer", background: dragOver ? C.navyGhost : uploading ? C.navyFaint : C.bg, transition: "all .2s ease" }}>
                    <input ref={fileInputRef} type="file" multiple onChange={onFileChange} accept=".md,.pdf,.docx,.txt,.json" style={{ display: "none" }} />
                    {uploading ? <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}><Spinner size={28} /><p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 700, color: C.navy }}>Đang xử lý tài liệu...</p><p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textLight }}>Cleaning → Semantic Chunking → Embedding → ChromaDB</p></div> : <div><p style={{ fontSize: 'calc(36px * var(--text-scale, 1))', marginBottom: 8 }}>📄</p><p style={{ fontSize: 'calc(15px * var(--text-scale, 1))', fontWeight: 700, color: C.navy }}>{dragOver ? "Thả file tại đây!" : "Kéo thả file hoặc click để chọn"}</p><p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textLight, marginTop: 6 }}>Hỗ trợ: .md, .pdf, .docx, .txt, .json · Tối đa 10MB</p></div>}
                </div>
            </Card>

            <InfoBox type="info"><strong>Quy trình:</strong> File upload → Tự động clean text → SemanticChunker cắt theo ngữ nghĩa → Embedding vào ChromaDB → AI Chatbot sử dụng để trả lời RAG.</InfoBox>
            <div style={{ height: 16 }} />

            <Card style={{ padding: 0, overflow: "hidden" }}>
                <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}><h3 style={{ fontSize: 'calc(15px * var(--text-scale, 1))', fontWeight: 700 }}>Tài liệu đã upload ({documents.length})</h3></div>
                {loading ? <div style={{ padding: 40, textAlign: "center", color: C.textLight }}>Đang tải...</div> : documents.length === 0 ? <div style={{ padding: "40px 20px", textAlign: "center" }}><p style={{ fontSize: 'calc(36px * var(--text-scale, 1))', marginBottom: 8 }}>📭</p><p style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, color: C.textMid }}>Chưa có tài liệu nào</p><p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textLight, marginTop: 4 }}>Upload file đầu tiên ở phần trên để bắt đầu.</p></div> : <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 'calc(13px * var(--text-scale, 1))' }}><thead><tr style={{ background: C.navyFaint, borderBottom: `1px solid ${C.border}` }}>{["Tài liệu", "Danh mục", "Số từ", "Trạng thái", "Ngày upload", ""].map(h => <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: C.textMid, fontWeight: 700, fontSize: 'calc(11px * var(--text-scale, 1))', letterSpacing: 0.5, textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>)}</tr></thead><tbody>{documents.map((doc, i) => <tr key={doc.id} style={{ borderBottom: `1px solid ${C.borderLight}`, background: i % 2 ? "#fafbff" : "transparent" }}><td style={{ padding: "12px 14px" }}><div style={{ display: "flex", alignItems: "center", gap: 9 }}><span style={{ fontSize: 'calc(18px * var(--text-scale, 1))' }}>📄</span><div><p style={{ fontWeight: 700, fontSize: 'calc(13px * var(--text-scale, 1))' }}>{doc.title}</p></div></div></td><td style={{ padding: "12px 14px" }}><Badge color="navy">{catLabel(doc.category || "general")}</Badge></td><td style={{ padding: "12px 14px", fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>{doc.word_count ? `${doc.word_count.toLocaleString()} từ` : "—"}</td><td style={{ padding: "12px 14px" }}><Badge color={doc.is_indexed ? "green" : "orange"}>{doc.is_indexed ? "Đã index" : "Chờ index"}</Badge></td><td style={{ padding: "12px 14px", fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid }}>{doc.created_at ? new Date(doc.created_at).toLocaleDateString("vi-VN") : "—"}</td><td style={{ padding: "12px 10px" }}><Btn size="xs" variant="danger" onClick={() => setDeleteConfirm(doc)}>🗑</Btn></td></tr>)}</tbody></table>}
            </Card>

            {deleteConfirm && <Modal title="Xóa tài liệu" onClose={() => setDeleteConfirm(null)}><InfoBox type="warn">Bạn có chắc muốn xóa <strong>{deleteConfirm.title}</strong>? Thao tác này sẽ xóa tài liệu khỏi database và các chunks liên quan trong ChromaDB.</InfoBox><div style={{ height: 14 }} /><div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><Btn variant="ghost" onClick={() => setDeleteConfirm(null)}>Hủy</Btn><Btn variant="danger" onClick={() => handleDelete(deleteConfirm.id)}>Xóa tài liệu</Btn></div></Modal>}
        </div>
    );
};