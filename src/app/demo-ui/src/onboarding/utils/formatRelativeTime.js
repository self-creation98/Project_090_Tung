export function formatRelativeTime(dateString) {
    if (!dateString) return "Chưa có ngày bắt đầu";
    const date = new Date(dateString);
    const now = new Date();
    date.setHours(0,0,0,0);
    now.setHours(0,0,0,0);
    const diffDays = Math.round((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays > 0) return `Bắt đầu sau ${diffDays} ngày`;
    if (diffDays === 0) return 'Bắt đầu hôm nay';
    if (diffDays === -1) return 'Bắt đầu hôm qua';
    if (diffDays > -30) return `Bắt đầu ${Math.abs(diffDays)} ngày trước`;
    return `Bắt đầu ${Math.floor(Math.abs(diffDays) / 30)} tháng trước`;
}

export function formatRelativeTimeCompact(dateString) {
    if (!dateString) return "Chưa có ngày";
    const date = new Date(dateString);
    const now = new Date();
    date.setHours(0,0,0,0);
    now.setHours(0,0,0,0);
    const diffDays = Math.round((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays > 0) return `Sau ${diffDays} ngày`;
    if (diffDays === 0) return 'Hôm nay';
    if (diffDays === -1) return 'Hôm qua';
    if (diffDays > -30) return `${Math.abs(diffDays)} ngày trước`;
    return `${Math.floor(Math.abs(diffDays) / 30)} tháng trước`;
}
