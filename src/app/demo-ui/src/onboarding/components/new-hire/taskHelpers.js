/**
 * Helper functions for OnboardingTaskList component
 */

// 1. Group + sort items
export const groupAndSortTasks = (tasks) => {
    // Lọc bỏ task bo_qua
    const filtered = tasks.filter(t => t.status !== 'bo_qua');

    // Gom nhóm
    const grouped = {
        compliance: [],
        tools: [],
        admin: [],
        training: [],
        role_specific: [],
        social: []
    };

    filtered.forEach(t => {
        if (grouped[t.category]) {
            grouped[t.category].push(t);
        } else {
            // Nếu có category lạ, đưa vào admin hoặc bỏ qua (đây là fallback)
            grouped.admin.push(t);
        }
    });

    // Thứ tự hiển thị các nhóm
    const groupOrder = ['compliance', 'tools', 'admin', 'training', 'role_specific', 'social'];

    const sortedGroups = [];

    groupOrder.forEach(cat => {
        if (grouped[cat].length > 0) {
            // Sort mảng con: sort theo deadline_date asc, đưa hoan_thanh xuống cuối
            const sortedItems = grouped[cat].sort((a, b) => {
                if (a.status === 'hoan_thanh' && b.status !== 'hoan_thanh') return 1;
                if (a.status !== 'hoan_thanh' && b.status === 'hoan_thanh') return -1;
                
                const dateA = new Date(a.deadline_date).getTime();
                const dateB = new Date(b.deadline_date).getTime();
                return dateA - dateB;
            });

            sortedGroups.push({
                categoryId: cat,
                label: getCategoryLabel(cat),
                items: sortedItems
            });
        }
    });

    return sortedGroups;
};

// 2. Map Category sang tiếng Việt
export const getCategoryLabel = (cat) => {
    const map = {
        admin: "Hành chính",
        training: "Đào tạo",
        tools: "Setup IT",
        compliance: "Tuân thủ",
        role_specific: "Theo vai trò",
        social: "Hòa nhập đội ngũ"
    };
    return map[cat] || "Khác";
};

// 3. Map Assignee
export const getOwnerLabel = (owner, ownerName) => {
    if (owner === 'new_hire') return "Tôi";
    const roleMap = {
        manager: "Manager",
        hr: "HR",
        it: "IT",
        admin: "Admin",
        finance: "Tài vụ"
    };
    const roleLabel = roleMap[owner] || owner;
    return ownerName ? `${roleLabel} (${ownerName})` : roleLabel;
};

// 4. Format Date
export const formatDateInfo = (dateString, status) => {
    if (!dateString) return { text: "", colorClass: "text-secondary", isBold: false };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const taskDate = new Date(dateString);
    taskDate.setHours(0, 0, 0, 0);

    const isToday = taskDate.getTime() === today.getTime();
    const isOverdue = taskDate.getTime() < today.getTime();
    const isDone = status === 'hoan_thanh';

    // Format D/M/YYYY (single digit if possible)
    const d = taskDate.getDate();
    const m = taskDate.getMonth() + 1;
    const y = taskDate.getFullYear();
    const dateStr = `${d}/${m}/${y}`;

    if (isDone) {
        return { text: dateStr, colorClass: "text-tertiary strike", isBold: false };
    }
    
    if (isToday) {
        return { text: "Hôm nay", colorClass: "text-orange", isBold: true };
    }
    
    if (isOverdue) {
        return { text: dateStr, colorClass: "text-orange", isBold: false };
    }

    return { text: dateStr, colorClass: "text-secondary", isBold: false };
};
