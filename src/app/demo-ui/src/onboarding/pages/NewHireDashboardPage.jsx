import { useEffect, useState } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Card } from "../components/common";
import { Sparkles, CheckCircle2, Clock, Calendar, ChevronRight, Circle, CheckCircle, FileText, UploadCloud, AlertCircle, Rocket } from "lucide-react";

export const NewHireDashboardPage = ({ user, onNav }) => {
    const [emp, setEmp] = useState(null);
    const [myItems, setMyItems] = useState([]);
    const [docsList, setDocsList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            setLoading(true);
            const empRes = await apiClient.listEmployees();
            if (empRes.success) {
                const me = (empRes.data || []).find(e => e.email === user?.email) || (empRes.data || [])[0];
                if (me) {
                    setEmp(me);
                    
                    // FETCH CHECKLIST
                    const clRes = await apiClient.getEmployeeChecklist(me.id);
                    let items = clRes.success ? (clRes.data?.items || []).filter(i => i.owner === "new_hire") : [];
                    // FORCE SEED DATA FOR DEMO
                    if (items.length === 0) {
                        items = [
                            { id: 1, title: "Cập nhật thông tin ngân hàng", status: "hoan_thanh", owner: "new_hire", deadline_date: "2026-05-02" },
                            { id: 2, title: "Ký hợp đồng thử việc", status: "dang_lam", owner: "new_hire", deadline_date: "2026-05-04" },
                            { id: 3, title: "Đọc sổ tay nhân viên", status: "chua_lam", owner: "new_hire", deadline_date: "2026-05-06" },
                            { id: 4, title: "Hoàn thành bài Test Security", status: "chua_lam", owner: "new_hire", deadline_date: "2026-05-05" },
                            { id: 5, title: "Thiết lập máy tính làm việc", status: "chua_lam", owner: "new_hire", deadline_date: "2026-05-05" }
                        ];
                    }
                    setMyItems(items);

                    // FETCH PREBOARDING DOCS
                    const docRes = await apiClient.getPreboarding(me.id);
                    let docs = docRes.success ? (docRes.data?.documents || docRes.data || []) : [];
                    // FORCE SEED DATA FOR DEMO
                    if (docs.length === 0) {
                        docs = [
                            { id: 1, document_type: "CCCD mặt trước", status: "verified" },
                            { id: 2, document_type: "CCCD mặt sau", status: "verified" },
                            { id: 3, document_type: "Bằng cấp cao nhất", status: "uploaded" },
                            { id: 4, document_type: "Sơ yếu lý lịch (Bản gốc)", status: "missing" }
                        ];
                    }
                    setDocsList(docs);
                }
            }
            setLoading(false);
        })();
    }, [user]);

    const done = myItems.filter(i => i.status === "hoan_thanh").length;
    const inProgress = myItems.filter(i => i.status === "dang_lam").length;
    const pct = myItems.length > 0 ? Math.round((done / myItems.length) * 100) : 0;
    
    const docsVerified = docsList.filter(d => d.status === "verified").length;
    const docsUploaded = docsList.filter(d => d.status === "uploaded").length;
    const docsMissing = docsList.filter(d => d.status === "missing" || d.status === "rejected").length;
    const docsTotal = docsList.length;
    const docsPct = docsTotal > 0 ? Math.round((docsVerified / docsTotal) * 100) : 0;
    
    const daysUntilStart = emp ? Math.ceil((new Date(emp.start_date) - new Date()) / 86400000) : 0;
    const startLabel = daysUntilStart > 0 ? `Còn ${daysUntilStart} ngày đến ngày làm việc đầu tiên (${emp?.start_date})` : daysUntilStart === 0 ? "Hôm nay là ngày đầu tiên của bạn! 🎉" : "Đang trong quá trình onboarding";
    const nextItem = myItems.find(i => i.status !== "hoan_thanh") || myItems[0];

    if (loading || !emp) return <div style={{ padding: 60, textAlign: "center", color: C.textLight }}>Đang tải trang chủ...</div>;

    // Calculate Donut properties
    const strokeDasharray = 283; // 2 * PI * 45
    const strokeDashoffset = strokeDasharray - (strokeDasharray * pct) / 100;

    return (
        <div className="main-content" style={{ animation: "fadeIn .2s ease", flex: 1, padding: "16px 32px 24px 32px" }}>
            {/* ── HERO ── */}
            <div style={{ background: "linear-gradient(135deg, #7C7CF7 0%, #6B8AFF 50%, #06B6D4 100%)", borderRadius: 16, padding: "36px", marginTop: 24, marginBottom: 24, color: C.white, position: "relative", overflow: "hidden", boxShadow: "0 10px 30px -10px rgba(124,124,247,0.4)" }}>
                <div style={{ position: "absolute", right: -20, top: -20, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,.15) 0%, transparent 70%)", pointerEvents: "none" }} />
                <div style={{ position: "absolute", right: 200, bottom: -80, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,.1) 0%, transparent 70%)", pointerEvents: "none" }} />
                
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
                    <div style={{ flex: 1, paddingRight: 40 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                            <div style={{ width: 64, height: 64, borderRadius: 18, background: "rgba(255,255,255,.2)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, flexShrink: 0, boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }}>👋</div>
                            <div>
                                <h1 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.2, margin: 0 }}>Chào mừng, {user?.full_name}!</h1>
                                <p style={{ fontSize: 15, color: "rgba(255,255,255,.9)", marginTop: 4, fontWeight: 500 }}>{startLabel}</p>
                            </div>
                        </div>
                        <p style={{ fontSize: 15, color: "rgba(255,255,255,.85)", marginTop: 20, lineHeight: 1.6, maxWidth: 640 }}>
                            Hành trình của bạn tại công ty chính thức bắt đầu. Hãy theo dõi tiến độ và hoàn thành các bước bên dưới. Nếu cần hỗ trợ bất kỳ quy trình nào, <strong style={{ color: "white" }}>AI Chatbot</strong> luôn sẵn sàng giải đáp.
                        </p>
                    </div>

                    {/* Progress Donut */}
                    <div style={{ width: 140, height: 140, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: "rgba(255,255,255,0.1)", borderRadius: "50%", backdropFilter: "blur(4px)" }}>
                        <svg width="140" height="140" viewBox="0 0 100 100" style={{ position: "absolute", transform: "rotate(-90deg)" }}>
                            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="8" />
                            <circle cx="50" cy="50" r="45" fill="none" stroke="#fff" strokeWidth="8" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease-out" }} />
                        </svg>
                        <div style={{ textAlign: "center" }}>
                            <p style={{ fontSize: 28, fontWeight: 800, margin: 0, lineHeight: 1 }}>{pct}%</p>
                            <p style={{ fontSize: 11, opacity: 0.9, fontWeight: 600, textTransform: "uppercase", marginTop: 4, letterSpacing: 0.5 }}>Hoàn thành</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── ACTION ROW (50/50 Split) ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
                {/* HÔM NAY */}
                <Card style={{ marginBottom: 0, padding: 0, display: "flex", flexDirection: "column" }}>
                    <div style={{ padding: "20px 24px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc", borderRadius: "12px 12px 0 0" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Calendar size={18} className="text-violet-600" />
                            <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", letterSpacing: 0.5 }}>HÔM NAY ({new Date().toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" })})</h3>
                        </div>
                        <button style={{ fontSize: 13, color: "#64748b", fontWeight: 600, background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }} onClick={() => onNav("checklist")}>Xem tất cả <ChevronRight size={14} /></button>
                    </div>
                    <div style={{ padding: "16px 24px", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                            <Clock size={16} color="#0891b2" style={{ marginTop: 2, flexShrink: 0 }} />
                            <div>
                                <p style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>9:00 - Gặp gỡ Manager (Anh Hùng)</p>
                                <p style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Phòng họp Tầng 3</p>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                            <CheckCircle2 size={16} color="#7C7CF7" style={{ marginTop: 2, flexShrink: 0 }} />
                            <div>
                                <p style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>Ký hợp đồng điện tử</p>
                                <p style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Cần hoàn thành trước 17:00 hôm nay</p>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                            <AlertCircle size={16} color="#eab308" style={{ marginTop: 2, flexShrink: 0 }} />
                            <div>
                                <p style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>Setup máy tính với IT</p>
                                <p style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Liên hệ IT Support để nhận máy</p>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* BƯỚC TIẾP THEO (AI Gợi Ý) */}
                <Card style={{ marginBottom: 0, padding: 0, display: "flex", flexDirection: "column" }}>
                    <div style={{ padding: "20px 24px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 10, background: "#f8fafc", borderRadius: "12px 12px 0 0" }}>
                        <Sparkles size={18} className="text-violet-600" />
                        <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", letterSpacing: 0.5 }}>BƯỚC TIẾP THEO (AI GỢI Ý)</h3>
                    </div>
                    <div style={{ padding: "24px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                        <div>
                            <h4 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>{nextItem?.title || "Hoàn tất onboarding"}</h4>
                            <div style={{ background: "rgba(255,255,255,0.6)", padding: "12px 16px", borderRadius: 8, border: "1px solid #ede9fe", marginBottom: 16 }}>
                                <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>
                                    <strong style={{ color: "#6d28d9" }}>💡 Tại sao quan trọng:</strong> HR cần ký xong trước 17h để tạo tài khoản nội bộ cho bạn vào ngày mai.
                                </p>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
                                <p style={{ fontSize: 13, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}><Clock size={14} /> Ước tính: 5-10 phút</p>
                                <p style={{ fontSize: 13, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}><Circle size={14} fill="#e2e8f0" /> 95% NV cùng team hoàn thành trong 30 phút</p>
                            </div>
                        </div>
                        <button style={{ background: "linear-gradient(135deg, #7C7CF7 0%, #06B6D4 100%)", color: "white", padding: "10px 20px", borderRadius: 8, fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, width: "fit-content", boxShadow: "0 4px 12px rgba(124,124,247,0.3)" }} onClick={() => onNav("checklist")}>
                            Bắt đầu ngay <ChevronRight size={16} />
                        </button>
                    </div>
                </Card>
            </div>

            {/* ── ONBOARDING PROGRESS (50/50 Split) ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
                {/* CHECKLIST */}
                <Card style={{ marginBottom: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-600"><CheckCircle2 size={16} /></div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b" }}>Checklist ({done}/{myItems.length})</h3>
                        </div>
                        <button style={{ fontSize: 13, color: "#64748b", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }} onClick={() => onNav("checklist")}>Xem tất cả →</button>
                    </div>
                    
                    <div style={{ height: 6, background: "#f1f5f9", borderRadius: 6, marginBottom: 20 }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? "#16a34a" : "linear-gradient(90deg, #7C7CF7, #06B6D4)", borderRadius: 6 }} />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {myItems.slice(0, 4).map(item => (
                            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                {item.status === "hoan_thanh" ? <CheckCircle size={18} className="text-green-500 flex-shrink-0" /> : item.status === "dang_lam" ? <Circle size={18} className="text-violet-500 flex-shrink-0" fill="url(#violet-gradient)" /> : <Circle size={18} className="text-slate-300 flex-shrink-0" />}
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontSize: 14, color: item.status === "hoan_thanh" ? "#64748b" : "#1e293b", fontWeight: item.status === "hoan_thanh" ? 500 : 600, textDecoration: item.status === "hoan_thanh" ? "line-through" : "none", display: "flex", alignItems: "center", gap: 6 }}>
                                        {item.title}
                                        {item.status === "dang_lam" && <span style={{ fontSize: 11, fontWeight: 700, color: "#7C7CF7", background: "#EDE9FE", padding: "2px 8px", borderRadius: 12 }}>Đang làm</span>}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* HỒ SƠ GIẤY TỜ */}
                <Card style={{ marginBottom: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div className="w-8 h-8 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-600"><FileText size={16} /></div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b" }}>Hồ sơ ({docsVerified}/{docsTotal})</h3>
                        </div>
                        <button style={{ fontSize: 13, color: "#64748b", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }} onClick={() => onNav("preboarding")}>Nộp tiếp →</button>
                    </div>

                    <div style={{ height: 6, background: "#f1f5f9", borderRadius: 6, marginBottom: 20 }}>
                        <div style={{ width: `${docsPct}%`, height: "100%", background: docsPct === 100 ? "#16a34a" : "linear-gradient(90deg, #06B6D4, #7EE8E8)", borderRadius: 6 }} />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {docsList.slice(0, 4).map(doc => (
                            <div key={doc.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                {doc.status === "verified" ? <CheckCircle size={18} className="text-green-500 flex-shrink-0" /> : doc.status === "uploaded" ? <Clock size={18} className="text-amber-500 flex-shrink-0" /> : <AlertCircle size={18} className="text-orange-500 flex-shrink-0" />}
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontSize: 14, color: doc.status === "verified" ? "#64748b" : "#1e293b", fontWeight: doc.status === "verified" ? 500 : 600, textDecoration: doc.status === "verified" ? "line-through" : "none" }}>{doc.document_type}</p>
                                </div>
                                {doc.status === "missing" && <button style={{ fontSize: 12, fontWeight: 700, color: "white", background: "#f97316", padding: "4px 10px", borderRadius: 4, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }} onClick={() => onNav("preboarding")}>Cần nộp</button>}
                                {doc.status === "uploaded" && <span style={{ fontSize: 11, fontWeight: 600, color: "#d97706", background: "#fef3c7", padding: "4px 8px", borderRadius: 4 }}>Chờ duyệt</span>}
                            </div>
                        ))}
                    </div>
                </Card>
            </div>


        </div>
    );
};