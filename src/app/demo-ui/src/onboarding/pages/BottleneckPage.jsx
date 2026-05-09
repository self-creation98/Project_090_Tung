import { useEffect, useState } from "react";
import { apiClient } from "../apiClient";
import { C } from "../theme";
import { Badge, Card, InfoBox } from "../components/common";

export const BottleneckPage = () => {
    const [bottlenecks, setBottlenecks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            setLoading(true);
            const res = await apiClient.getBottlenecks();
            if (res.success) setBottlenecks(res.data);
            setLoading(false);
        })();
    }, []);

    return (
        <div style={{ animation: "fadeIn .2s ease" }}>
            <div style={{ padding: "24px 0 18px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div>
                    <h2 style={{ fontSize: 'calc(22px * var(--text-scale, 1))', fontWeight: 800 }}>🚦 Phân tích nghẽn (Bottlenecks)</h2>
                    <p style={{ color: C.textMid, fontSize: 'calc(13px * var(--text-scale, 1))', marginTop: 3 }}>
                        Hiển thị các nhiệm vụ đang bị trễ hạn trên nhiều nhân viên, giúp HR nhận diện điểm nghẽn trong quy trình.
                    </p>
                </div>
            </div>

            <InfoBox type="info" style={{ marginBottom: 20 }}>
                <strong>Tiêu chí:</strong> Hiển thị các task (Nhiệm vụ) có ít nhất 2 nhân viên đang quá hạn.
            </InfoBox>

            <Card style={{ padding: 0, overflow: "hidden" }}>
                {loading ? (
                    <div style={{ padding: 40, textAlign: "center", color: C.textLight }}>Đang tải dữ liệu...</div>
                ) : bottlenecks.length === 0 ? (
                    <div style={{ padding: 40, textAlign: "center", color: C.textMid }}>
                        <p style={{ fontSize: 'calc(28px * var(--text-scale, 1))', marginBottom: 8 }}>🎉</p>
                        <p style={{ fontWeight: 600 }}>Tuyệt vời! Không có điểm nghẽn nào hiện tại.</p>
                        <p style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textLight, marginTop: 4 }}>Mọi nhiệm vụ đều đang tiến triển tốt hoặc chưa bị quá hạn hàng loạt.</p>
                    </div>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 'calc(13px * var(--text-scale, 1))' }}>
                        <thead>
                            <tr style={{ background: C.navyFaint, borderBottom: `1px solid ${C.border}` }}>
                                {["Nhiệm vụ bị nghẽn", "Phân loại", "Trách nhiệm (Owner)", "Số NV bị ảnh hưởng", "Trễ trung bình"].map(h => (
                                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: C.textMid, fontWeight: 700, fontSize: 'calc(11px * var(--text-scale, 1))', letterSpacing: 0.5, textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {bottlenecks.map((b, i) => (
                                <tr key={i} style={{ borderBottom: `1px solid ${C.borderLight}`, background: i % 2 ? "#fafbff" : "transparent" }}>
                                    <td style={{ padding: "14px 16px" }}>
                                        <p style={{ fontWeight: 700, fontSize: 'calc(14px * var(--text-scale, 1))' }}>{b.task_name}</p>
                                    </td>
                                    <td style={{ padding: "14px 16px" }}>
                                        <Badge color="gray">{b.category || "General"}</Badge>
                                    </td>
                                    <td style={{ padding: "14px 16px", fontWeight: 600 }}>
                                        <Badge color={b.owner === "it" ? "blue" : b.owner === "manager" ? "orange" : "navy"}>{b.owner}</Badge>
                                    </td>
                                    <td style={{ padding: "14px 16px" }}>
                                        <span style={{ color: C.danger, fontWeight: 800, fontSize: 'calc(15px * var(--text-scale, 1))' }}>{b.affected_employees}</span> NV
                                    </td>
                                    <td style={{ padding: "14px 16px" }}>
                                        <span style={{ color: C.warn, fontWeight: 700 }}>{b.avg_overdue_days} ngày</span>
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
