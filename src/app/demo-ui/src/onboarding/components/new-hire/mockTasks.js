const today = new Date();
const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 3);
const nextWeek = new Date(today); nextWeek.setDate(nextWeek.getDate() + 7);

const formatDate = (d) => d.toISOString().split('T')[0];

export const MOCK_TASKS = [
    {
        id: "t1",
        title: "Tạo email công ty",
        category: "tools",
        deadline_date: formatDate(yesterday), // Quá hạn
        owner: "it",
        owner_name: "Anh Tuấn",
        status: "chua_bat_dau",
        is_mandatory: true
    },
    {
        id: "t2",
        title: "Cấp thẻ ra vào",
        category: "admin",
        deadline_date: formatDate(tomorrow),
        owner: "admin",
        owner_name: "Hương",
        status: "chua_bat_dau",
        is_mandatory: true
    },
    {
        id: "t3",
        title: "Setup máy tính",
        category: "tools",
        deadline_date: formatDate(yesterday),
        owner: "it",
        owner_name: "Anh Tuấn",
        status: "chua_bat_dau",
        is_mandatory: true
    },
    {
        id: "t4",
        title: "Cập nhật tài khoản ngân hàng",
        category: "admin",
        deadline_date: formatDate(yesterday), // Đã xong thì date không quan trọng, sẽ gạch ngang
        owner: "new_hire",
        status: "hoan_thanh",
        is_mandatory: true
    },
    {
        id: "t5",
        title: "Ký hợp đồng thử việc",
        category: "compliance",
        deadline_date: formatDate(today), // Hôm nay
        owner: "new_hire",
        status: "chua_bat_dau",
        is_mandatory: true
    },
    {
        id: "t6",
        title: "Đọc sổ tay nhân viên",
        category: "training",
        deadline_date: formatDate(tomorrow),
        owner: "new_hire",
        status: "chua_bat_dau",
        is_mandatory: false
    },
    {
        id: "t7",
        title: "Ký cam kết bảo mật (NDA)",
        category: "compliance",
        deadline_date: formatDate(today),
        owner: "new_hire",
        status: "chua_bat_dau",
        is_mandatory: true
    },
    {
        id: "t8",
        title: "Tham gia Welcome Lunch",
        category: "social",
        deadline_date: formatDate(nextWeek),
        owner: "manager",
        owner_name: "Hùng",
        status: "chua_bat_dau",
        is_mandatory: false
    },
    {
        id: "t9",
        title: "Cài đặt VPN",
        category: "tools",
        deadline_date: formatDate(tomorrow),
        owner: "new_hire",
        status: "chua_bat_dau",
        is_mandatory: true
    }
];
