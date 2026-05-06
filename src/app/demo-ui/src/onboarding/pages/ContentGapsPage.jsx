import { useEffect, useState } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Badge, Card, InfoBox } from "../components/common";

export const ContentGapsPage = () => {
    const [gapsData, setGapsData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            setLoading(true);
            const res = await apiClient.getContentGaps();
            if (res.success) setGapsData(res.data);
            setLoading(false);
        })();
    }, []);

    return (
        <div style={{ animation: "fadeIn .2s ease" }}>
            <div style={{ padding: "24px 0 18px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div>
                    <h2 style={{ fontSize: 22, fontWeight: 800 }}>❓ Lỗ hổng Nội dung (Content Gaps)</h2>
                    <p style={{ color: C.textMid, fontSize: 13, marginTop: 3 }}>
                        Theo dõi các câu hỏi mà AI Chatbot không thể trả lời do thiếu tài liệu Knowledge Base.
                    </p>
                </div>
            </div>

            <InfoBox type="info" style={{ marginBottom: 20 }}>
                Dữ liệu được lấy từ các cuộc hội thoại mà AI báo <strong>"Tôi chưa có thông tin"</strong>. Cần cập nhật thêm tài liệu cho các nhóm chủ đề này.
            </InfoBox>

            <Card style={{ padding: 0, overflow: "hidden" }}>
                {loading ? (
                    <div style={{ padding: 40, textAlign: "center", color: C.textLight }}>Đang tải dữ liệu...</div>
                ) : !gapsData || gapsData.total_unanswered === 0 ? (
                    <div style={{ padding: 40, textAlign: "center", color: C.textMid }}>
                        <p style={{ fontSize: 28, marginBottom: 8 }}>🎉</p>
                        <p style={{ fontWeight: 600 }}>Tài liệu của bạn rất đầy đủ!</p>
                        <p style={{ fontSize: 12, color: C.textLight, marginTop: 4 }}>Không có câu hỏi nào chưa được giải đáp.</p>
                    </div>
                ) : gapsData.has_clusters ? (
                    <div style={{ padding: "16px 20px" }}>
                        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>
                            Phân nhóm chủ đề còn thiếu ({gapsData.total_unanswered} câu hỏi)
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {gapsData.clusters.map((c, i) => (
                                <div key={i} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                                        <h4 style={{ fontSize: 15, fontWeight: 700, color: C.navy }}>{c.topic}</h4>
                                        <Badge color="red">{c.question_count} lượt hỏi</Badge>
                                    </div>
                                    <p style={{ fontSize: 12, color: C.textMid, fontWeight: 600, marginBottom: 6 }}>Ví dụ câu hỏi:</p>
                                    <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: C.text }}>
                                        {c.sample_questions.map((q, j) => (
                                            <li key={j} style={{ marginBottom: 4 }}>{q}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                        <thead>
                            <tr style={{ background: C.navyFaint, borderBottom: `1px solid ${C.border}` }}>
                                {["Câu hỏi của nhân viên", "Lý do", "Ngày hỏi"].map(h => (
                                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: C.textMid, fontWeight: 700, fontSize: 11, letterSpacing: 0.5, textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {gapsData.questions?.map((q, i) => (
                                <tr key={i} style={{ borderBottom: `1px solid ${C.borderLight}`, background: i % 2 ? "#fafbff" : "transparent" }}>
                                    <td style={{ padding: "14px 16px", fontWeight: 600 }}>{q.question_text}</td>
                                    <td style={{ padding: "14px 16px" }}>
                                        <Badge color="orange">{q.reason || "Low confidence"}</Badge>
                                    </td>
                                    <td style={{ padding: "14px 16px", color: C.textMid }}>
                                        {new Date(q.created_at).toLocaleString("vi-VN")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </Card>
        </div>
    );
};
