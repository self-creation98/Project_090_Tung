import { C } from "../../../theme";
import React from "react";
import { ProgressIndicator } from "../ProgressIndicator";
import { formatRelativeTime } from "../../../utils/formatRelativeTime";

export function TabOverview({ emp }) {
    return (
        <div style={{ display: "grid", gridTemplateColumns: "60% 40%", gap: 24, padding: "24px 0", alignItems: "flex-start" }}>
            {/* Left Column 60% */}
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {/* Progress Card */}
                <div style={{ background: C.bgCard, borderRadius: 12, border: "1px solid #E5E7EB", padding: 24, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                        <h3 style={{ margin: 0, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, color: C.text }}>Tiến độ Onboarding</h3>
                        <span style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 600, color: C.navy }}>{emp.completion_percentage || 0}%</span>
                    </div>
                    <ProgressIndicator percentage={emp.completion_percentage} height={12} />
                    <div style={{ display: "flex", gap: 24, marginTop: 24 }}>
                        <div>
                            <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, marginBottom: 4 }}>Hoàn thành</div>
                            <div style={{ fontSize: 'calc(18px * var(--text-scale, 1))', fontWeight: 700, color: "#10B981" }}>12 <span style={{ fontSize: 'calc(13px * var(--text-scale, 1))', fontWeight: 400, color: C.textMid }}>/ 24</span></div>
                        </div>
                        <div>
                            <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, marginBottom: 4 }}>Đang chờ</div>
                            <div style={{ fontSize: 'calc(18px * var(--text-scale, 1))', fontWeight: 700, color: "#F59E0B" }}>3</div>
                        </div>
                        <div>
                            <div style={{ fontSize: 'calc(13px * var(--text-scale, 1))', color: C.textMid, marginBottom: 4 }}>Quá hạn</div>
                            <div style={{ fontSize: 'calc(18px * var(--text-scale, 1))', fontWeight: 700, color: "#EF4444" }}>1</div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div style={{ background: C.bgCard, borderRadius: 12, border: "1px solid #E5E7EB", padding: 24, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                    <h3 style={{ margin: 0, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, color: C.text, marginBottom: 16 }}>Hoạt động gần đây</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {[
                            { action: "Hoàn thành bài tập Culture 101", time: "2 giờ trước" },
                            { action: "Đã ký hợp đồng lao động", time: "Hôm qua" },
                            { action: "Hoàn thiện hồ sơ nhân sự", time: "2 ngày trước" },
                        ].map((act, i) => (
                            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                                <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.navy, marginTop: 6 }} />
                                <div>
                                    <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.text, fontWeight: 500 }}>{act.action}</div>
                                    <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginTop: 2 }}>{act.time}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Upcoming Milestones */}
                <div style={{ background: C.bgCard, borderRadius: 12, border: "1px solid #E5E7EB", padding: 24, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                    <h3 style={{ margin: 0, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, color: C.text, marginBottom: 16 }}>Milestones sắp tới</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: C.bg, borderRadius: 8, border: "1px solid #F3F4F6" }}>
                            <div>
                                <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.text }}>1:1 với Manager lần đầu</div>
                                <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginTop: 2 }}>Trong 2 ngày tới</div>
                            </div>
                            <div style={{ padding: "4px 8px", background: C.navyFaint, color: C.navy, borderRadius: 6, fontSize: 'calc(12px * var(--text-scale, 1))', fontWeight: 600 }}>Week 1</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column 40% */}
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {/* Health Insights */}
                <div style={{ background: emp.health_score === "red" ? "#FEF2F2" : emp.health_score === "yellow" ? "#FFFBEB" : "#F0FDF4", borderRadius: 12, border: `1px solid ${emp.health_score === "red" ? "#FECACA" : emp.health_score === "yellow" ? "#FEF3C7" : "#BBF7D0"}`, padding: 24, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                    <h3 style={{ margin: 0, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, color: emp.health_score === "red" ? "#991B1B" : emp.health_score === "yellow" ? "#92400E" : "#166534", marginBottom: 12 }}>Health Insights</h3>
                    <ul style={{ margin: 0, paddingLeft: 20, fontSize: 'calc(14px * var(--text-scale, 1))', color: emp.health_score === "red" ? "#991B1B" : emp.health_score === "yellow" ? "#92400E" : "#166534", display: "flex", flexDirection: "column", gap: 6 }}>
                        {emp.health_score === "red" && (
                            <>
                                <li>Chưa đăng nhập hệ thống 3 ngày qua</li>
                                <li>Có 2 task quan trọng quá hạn</li>
                            </>
                        )}
                        {emp.health_score === "yellow" && (
                            <>
                                <li>Chưa hoàn thành quiz hội nhập</li>
                                <li>Tốc độ học chậm hơn 20% so với cohort</li>
                            </>
                        )}
                        {emp.health_score === "green" && (
                            <li>Mọi thứ đang diễn ra rất tốt. Nhân viên đang vượt tiến độ dự kiến!</li>
                        )}
                    </ul>
                </div>

                {/* Quick Info Card */}
                <div style={{ background: C.bgCard, borderRadius: 12, border: "1px solid #E5E7EB", padding: 24, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                    <h3 style={{ margin: 0, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, color: C.text, marginBottom: 16 }}>Thông tin chung</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginBottom: 4 }}>Ngày bắt đầu</div>
                            <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.text, fontWeight: 500 }}>{formatRelativeTime(emp.start_date)}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginBottom: 4 }}>Dự kiến kết thúc Onboarding</div>
                            <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.text, fontWeight: 500 }}>Sau 30 ngày</div>
                        </div>
                        <div>
                            <div style={{ fontSize: 'calc(12px * var(--text-scale, 1))', color: C.textMid, marginBottom: 4 }}>Email cá nhân</div>
                            <div style={{ fontSize: 'calc(14px * var(--text-scale, 1))', color: C.text, fontWeight: 500 }}>{emp.email}</div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions Panel */}
                <div style={{ background: C.bgCard, borderRadius: 12, border: "1px solid #E5E7EB", padding: 24, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                    <h3 style={{ margin: 0, fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 600, color: C.text, marginBottom: 16 }}>Thao tác nhanh</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <button style={{ width: "100%", textAlign: "left", padding: "10px 16px", background: C.bg, border: "1px solid #F3F4F6", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.text, cursor: "pointer" }}>Gửi lời chào mừng</button>
                        <button style={{ width: "100%", textAlign: "left", padding: "10px 16px", background: C.bg, border: "1px solid #F3F4F6", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.text, cursor: "pointer" }}>Yêu cầu cập nhật hồ sơ</button>
                        <button style={{ width: "100%", textAlign: "left", padding: "10px 16px", background: C.bg, border: "1px solid #F3F4F6", borderRadius: 8, fontSize: 'calc(14px * var(--text-scale, 1))', fontWeight: 500, color: C.text, cursor: "pointer" }}>Đặt lịch Check-in</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
