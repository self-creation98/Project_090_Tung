export const roleIs = (user, ...roles) => roles.includes(user?.vai_tro);

export const statusColorMap = (status) => {
  const map = {
    completed: "green",
    hoan_thanh: "green",
    verified: "green",
    da_duyet: "green",
    in_progress: "blue",
    dang_lam: "blue",
    dang_thuc_hien: "blue",
    uploaded: "blue",
    pre_boarding: "orange",
    chua_bat_dau: "orange",
    missing: "orange",
    ban_thao: "yellow",
    rejected: "red",
    terminated: "red",
    red: "red",
    yellow: "yellow",
    green: "green",
    pending: "orange",
  };
  return map[status] || "gray";
};

export const statusLabel = (status) => {
  const map = {
    pre_boarding: "Pre-boarding",
    in_progress: "Đang onboard",
    completed: "Hoàn thành",
    terminated: "Đã nghỉ",
    ban_thao: "Bản thảo",
    da_duyet: "Đã duyệt",
    hoan_thanh: "Hoàn thành",
    chua_bat_dau: "Chưa bắt đầu",
    dang_lam: "Đang làm",
    verified: "Hợp lệ",
    uploaded: "Đã nộp",
    missing: "Thiếu",
    rejected: "Từ chối",
    pending: "Chờ xử lý",
    green: "Tốt",
    yellow: "Chú ý",
    red: "Cần xử lý",
  };
  return map[status] || status?.replace(/_/g, " ");
};