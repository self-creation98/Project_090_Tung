import { useState, useEffect } from "react";
import { C } from "../theme";
import { Card, Btn, Field, InfoBox, CustomSelect } from "../components/common";
import { apiClient } from "../apiClient";

export const MockPanelPage = ({ toast }) => {
    const [employees, setEmployees] = useState([]);
    const [loadingEmployees, setLoadingEmployees] = useState(false);

    // HRIS State
    const [hrisData, setHrisData] = useState({
        employee_code: "VGM-0099",
        full_name: "Nguyễn Văn Test",
        personal_email: "nvtest99@gmail.com",
        role: "Software Engineer",
        department: "Engineering",
        seniority: "Junior",
        start_date: new Date().toISOString().split('T')[0]
    });
    const [hrisLoading, setHrisLoading] = useState(false);

    // LMS State
    const [lmsData, setLmsData] = useState({
        employee_id: "",
        course_id: "sec-101",
        status: "completed"
    });
    const [lmsLoading, setLmsLoading] = useState(false);

    // IT Ops State
    const [itData, setItData] = useState({
        employee_id: "",
        ticket_id: "IT-9921",
        status: "resolved",
        provisioned_email: ""
    });
    const [itLoading, setItLoading] = useState(false);

    const inputStyle = { width: "100%", padding: "8px 12px", borderRadius: 6, border: `1px solid ${C.border}`, fontSize: 'calc(13px * var(--text-scale, 1))', background: C.white, boxSizing: "border-box" };

    const loadEmployees = async () => {
        setLoadingEmployees(true);
        const res = await apiClient.listEmployees();
        if (res.success && res.data) {
            setEmployees(res.data);
            if (res.data.length > 0) {
                setLmsData(prev => ({ ...prev, employee_id: prev.employee_id || res.data[0].id }));
                setItData(prev => ({ ...prev, employee_id: prev.employee_id || res.data[0].id }));
            }
        }
        setLoadingEmployees(false);
    };

    useEffect(() => {
        loadEmployees();
    }, []);

    const handleHrisSubmit = async () => {
        setHrisLoading(true);
        const payload = {
            event: "employee.created",
            data: {
                full_name: hrisData.full_name,
                personal_email: hrisData.personal_email,
                role: hrisData.role.toLowerCase().replace(/\s+/g, "_"),
                department: hrisData.department.toLowerCase(),
                seniority: hrisData.seniority.toLowerCase(),
                start_date: hrisData.start_date,
            }
        };
        const res = await apiClient.triggerHrisWebhook(payload);
        setHrisLoading(false);
        if (res.success) {
            toast("✅ HRIS Webhook đã gọi thành công!");
            // Tải lại danh sách nhân viên để hiện thị trong dropdown LMS/IT
            loadEmployees();
        }
        else toast(`❌ Lỗi HRIS Webhook: ${res.error}`, "error");
    };

    const handleLmsSubmit = async () => {
        if (!lmsData.employee_id) return toast("❌ Vui lòng chọn nhân viên", "error");
        setLmsLoading(true);
        const payload = {
            event: "course.completed",
            data: {
                employee_id: lmsData.employee_id,
                course_id: lmsData.course_id,
                course_name: "Khóa học " + lmsData.course_id.toUpperCase(),
                score: 100,
                passed: true
            }
        };
        const res = await apiClient.triggerLmsWebhook(payload);
        setLmsLoading(false);
        if (res.success) toast("✅ LMS Webhook đã gọi thành công!");
        else toast(`❌ Lỗi LMS Webhook: ${res.error}`, "error");
    };

    const handleItSubmit = async () => {
        if (!itData.employee_id) return toast("❌ Vui lòng chọn nhân viên", "error");
        setItLoading(true);
        const payload = {
            event: "ticket.resolved",
            data: {
                employee_id: itData.employee_id,
                task_type: "account_provisioning",
                resolved_by: "Mock IT Admin",
                provisioned_email: itData.provisioned_email || undefined,
                items_completed: [
                    { type: "email", detail: "Email created" },
                    { type: "vpn", detail: "VPN access granted" }
                ]
            }
        };
        const res = await apiClient.triggerItWebhook(payload);
        setItLoading(false);
        if (res.success) toast("✅ IT Ops Webhook đã gọi thành công!");
        else toast(`❌ Lỗi IT Ops Webhook: ${res.error}`, "error");
    };

    return (
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "20px 0" }}>
            <h2 style={{ fontSize: 'calc(24px * var(--text-scale, 1))', fontWeight: 800, marginBottom: 8, color: C.navy }}>🕹️ Mock Control Panel</h2>
            <p style={{ color: C.textMid, fontSize: 'calc(14px * var(--text-scale, 1))', marginBottom: 24 }}>Công cụ giả lập bắn Webhook từ các hệ thống bên ngoài (HRIS, LMS, IT Ops) để phục vụ test và demo hệ thống AI Onboarding.</p>

            <div style={{ marginBottom: 24 }}>
                <InfoBox type="warn">
                    Lưu ý: Chức năng này chỉ dành cho HR Admin. Các webhook này sẽ kích hoạt trực tiếp các pipeline (Tạo checklist, Nhắc nhở, Cập nhật trạng thái) trong hệ thống như khi chạy thật.
                </InfoBox>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                {/* HRIS Card */}
                <Card style={{ gridColumn: "1 / -1" }}>
                    <h3 style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 700, marginBottom: 16, borderBottom: `1px solid ${C.border}`, paddingBottom: 10, color: C.navy }}>🟢 HRIS Simulator (Tạo nhân viên mới)</h3>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                        <Field label="Mã NV"><input style={inputStyle} value={hrisData.employee_code} onChange={e => setHrisData({ ...hrisData, employee_code: e.target.value })} /></Field>
                        <Field label="Họ tên"><input style={inputStyle} value={hrisData.full_name} onChange={e => setHrisData({ ...hrisData, full_name: e.target.value })} /></Field>
                        <Field label="Email cá nhân"><input style={inputStyle} value={hrisData.personal_email} onChange={e => setHrisData({ ...hrisData, personal_email: e.target.value })} /></Field>
                        <Field label="Vai trò (Role)"><input style={inputStyle} value={hrisData.role} onChange={e => setHrisData({ ...hrisData, role: e.target.value })} /></Field>
                        <Field label="Phòng ban"><input style={inputStyle} value={hrisData.department} onChange={e => setHrisData({ ...hrisData, department: e.target.value })} /></Field>
                        <Field label="Seniority"><input style={inputStyle} value={hrisData.seniority} onChange={e => setHrisData({ ...hrisData, seniority: e.target.value })} /></Field>
                    </div>
                    <div style={{ marginTop: 10 }}>
                        <Btn onClick={handleHrisSubmit} loading={hrisLoading} icon="🚀">Gửi Webhook tạo nhân viên</Btn>
                    </div>
                </Card>

                {/* LMS Card */}
                <Card>
                    <h3 style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 700, marginBottom: 16, borderBottom: `1px solid ${C.border}`, paddingBottom: 10, color: C.navy }}>📚 LMS Simulator</h3>
                    <Field label="Nhân viên">
                        <CustomSelect
                            value={lmsData.employee_id}
                            onChange={id => setLmsData({ ...lmsData, employee_id: id })}
                            options={employees.map(emp => {
                                const displayEmail = emp.email?.startsWith('pending_') ? emp.personal_email : emp.email;
                                return { value: emp.id, label: emp.full_name, sublabel: displayEmail };
                            })}
                            width="100%"
                            placeholder="-- Chọn nhân viên --"
                        />
                    </Field>
                    <Field label="Course ID"><input style={inputStyle} value={lmsData.course_id} onChange={e => setLmsData({ ...lmsData, course_id: e.target.value })} /></Field>
                    <Field label="Trạng thái">
                        <CustomSelect
                            value={lmsData.status}
                            onChange={val => setLmsData({ ...lmsData, status: val })}
                            options={[
                                { value: "completed", label: "Hoàn thành" },
                                { value: "in_progress", label: "Đang thực hiện" }
                            ]}
                            width="100%"
                        />
                    </Field>
                    <div style={{ marginTop: 20 }}>
                        <Btn onClick={handleLmsSubmit} loading={lmsLoading} variant="secondary">Báo cáo hoàn thành khóa học</Btn>
                    </div>
                </Card>

                {/* IT Ops Card */}
                <Card>
                    <h3 style={{ fontSize: 'calc(16px * var(--text-scale, 1))', fontWeight: 700, marginBottom: 16, borderBottom: `1px solid ${C.border}`, paddingBottom: 10, color: C.navy }}>💻 IT Ops Simulator</h3>
                    <Field label="Nhân viên">
                        <CustomSelect
                            value={itData.employee_id}
                            onChange={id => setItData({ ...itData, employee_id: id })}
                            options={employees.map(emp => {
                                const displayEmail = emp.email?.startsWith('pending_') ? emp.personal_email : emp.email;
                                return { value: emp.id, label: emp.full_name, sublabel: displayEmail };
                            })}
                            width="100%"
                            placeholder="-- Chọn nhân viên --"
                        />
                    </Field>
                    <Field label="Email cấp phát (Công ty)"><input style={inputStyle} placeholder="an.nguyen@company.com" value={itData.provisioned_email} onChange={e => setItData({ ...itData, provisioned_email: e.target.value })} /></Field>
                    <Field label="Ticket ID"><input style={inputStyle} value={itData.ticket_id} onChange={e => setItData({ ...itData, ticket_id: e.target.value })} /></Field>
                    <Field label="Trạng thái">
                        <CustomSelect
                            value={itData.status}
                            onChange={val => setItData({ ...itData, status: val })}
                            options={[
                                { value: "resolved", label: "Resolved (Đã xử lý)" },
                                { value: "pending", label: "Pending" }
                            ]}
                            width="100%"
                        />
                    </Field>
                    <div style={{ marginTop: 20 }}>
                        <Btn onClick={handleItSubmit} loading={itLoading} variant="secondary">Báo cáo cấp phát thiết bị xong</Btn>
                    </div>
                </Card>
            </div>
        </div>
    );
};
