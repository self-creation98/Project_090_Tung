const API_BASE = "http://localhost:8000";

export const apiClient = {
  token: null,
  setToken(t) {
    this.token = t;
  },
  async req(method, path, body) {
    const headers = { "Content-Type": "application/json" };
    if (this.token) headers["Authorization"] = `Bearer ${this.token}`;
    try {
      const response = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await response.json();
      if (!response.ok || data.success === false) {
        let errMsg = "Lỗi từ server";
        if (data.error) {
          errMsg = typeof data.error === "string" ? data.error : JSON.stringify(data.error);
        } else if (data.detail) {
          if (Array.isArray(data.detail)) errMsg = data.detail.map(d => d.msg).join(", ");
          else if (typeof data.detail === "string") errMsg = data.detail;
          else errMsg = JSON.stringify(data.detail);
        }
        return { success: false, error: errMsg };
      }
      return data;
    } catch {
      return { success: false, error: "Network error — backend không phản hồi" };
    }
  },
  async login(email, password) {
    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      });
      const data = await response.json();
      if (data.access_token) return data;
      let errMsg = "Đăng nhập thất bại";
      if (data.detail) {
        if (Array.isArray(data.detail)) errMsg = data.detail.map(d => d.msg).join(", ");
        else if (typeof data.detail === "string") errMsg = data.detail;
        else errMsg = JSON.stringify(data.detail);
      }
      return { detail: errMsg };
    } catch {
      return { detail: "Không thể kết nối backend — vui lòng kiểm tra server đang chạy tại " + API_BASE };
    }
  },
  async getMe() { return this.req("GET", "/api/auth/me"); },
  async listEmployees(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.req("GET", `/api/employees${query ? "?" + query : ""}`);
  },
  async createEmployee(data) { return this.req("POST", "/api/employees", data); },
  async updateEmployee(id, data) { return this.req("PATCH", `/api/employees/${id}`, data); },
  async deleteEmployee(id) { return this.req("DELETE", `/api/employees/${id}`); },
  async generateChecklist(employee_id) { return this.req("POST", "/api/checklist/generate", { employee_id }); },
  async getPlan(plan_id) { return this.req("GET", `/api/checklist/${plan_id}`); },
  async approvePlan(plan_id, approved_by) { return this.req("POST", `/api/checklist/${plan_id}/approve`, { approved_by }); },
  async completeItem(item_id, completed_by) { return this.req("PATCH", `/api/checklist/items/${item_id}/complete`, { completed_by }); },
  async getEmployeeChecklist(employee_id) { return this.req("GET", `/api/employees/${employee_id}/checklist`); },
  async sendChat(employee_id, message) { return this.req("POST", "/api/chat", { employee_id, message }); },
  async getChatHistory(employee_id) { return this.req("GET", `/api/chat/history/${employee_id}`); },
  async sendFeedback(message_id, feedback) { return this.req("POST", "/api/chat/feedback", { message_id, feedback }); },
  async getPreboarding(employee_id) { return this.req("GET", `/api/preboarding/${employee_id}`); },
  async uploadPreboarding(employee_id, document_type, file) {
    const formData = new FormData();
    formData.append("document_type", document_type);
    formData.append("file", file);
    const headers = {};
    if (this.token) headers["Authorization"] = `Bearer ${this.token}`;
    try {
      const response = await fetch(`${API_BASE}/api/preboarding/${employee_id}/upload`, {
        method: "POST",
        headers,
        body: formData,
      });
      return await response.json();
    } catch {
      return { success: false, error: "Network error — backend không phản hồi" };
    }
  },
  async verifyDoc(employee_id, document_id, verified_by) { return this.req("POST", `/api/preboarding/${employee_id}/verify/${document_id}`, { verified_by }); },
  async rejectDoc(employee_id, document_id, rejected_reason) { return this.req("POST", `/api/preboarding/${employee_id}/reject/${document_id}`, { rejected_reason }); },
  async runReminders() { return this.req("POST", "/api/reminders/run"); },
  async getReminderStats() { return this.req("GET", "/api/reminders/stats"); },
  async assignBuddy(employee_id) { return this.req("POST", "/api/actions/assign-buddy", { employee_id }); },
  async escalateIt(employee_id) { return this.req("POST", "/api/actions/escalate-it", { employee_id }); },
  async scheduleCheckin(employee_id, note) { return this.req("POST", "/api/actions/schedule-checkin", { employee_id, note }); },
  async sendReminder(employee_id, custom_message) { return this.req("POST", "/api/actions/send-reminder", { employee_id, custom_message }); },
  async listDocuments() { return this.req("GET", "/api/documents"); },
  async deleteDocument(id) { return this.req("DELETE", `/api/documents/${id}`); },
  async reindexDocuments() { return this.req("POST", "/api/documents/reindex"); },
  async uploadDocumentFile(file, category) {
    const formData = new FormData();
    formData.append("file", file);
    if (category) formData.append("category", category);
    const headers = {};
    if (this.token) headers["Authorization"] = `Bearer ${this.token}`;
    try {
      const response = await fetch(`${API_BASE}/api/documents/upload-file`, {
        method: "POST",
        headers,
        body: formData,
      });
      return await response.json();
    } catch {
      return { success: false, error: "Network error — backend không phản hồi" };
    }
  },
  async triggerHrisWebhook(payload) { return this.req("POST", "/api/webhooks/hris/new-employee", payload); },
  async triggerLmsWebhook(payload) { return this.req("POST", "/api/webhooks/lms/course-completed", payload); },
  async triggerItWebhook(payload) { return this.req("POST", "/api/webhooks/it/ticket-resolved", payload); },
  async getBottlenecks(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.req("GET", `/api/analytics/bottlenecks${query ? "?" + query : ""}`);
  },
  async getContentGaps() { return this.req("GET", "/api/analytics/content-gaps"); },
  async clusterGaps() { return this.req("POST", "/api/analytics/cluster-gaps"); },
  async getNotifications() { return this.req("GET", "/api/notifications"); },
  async markNotificationRead(id) { return this.req("PUT", `/api/notifications/${id}/read`); },
  async markAllNotificationsRead() { return this.req("PUT", "/api/notifications/read-all"); },
  async getDashboardNewHire() { return this.req("GET", "/api/dashboard/new_hire"); },
  async getDashboardManager() { return this.req("GET", "/api/dashboard/manager"); },
  async getDashboardHR() { return this.req("GET", "/api/dashboard/hr"); },
};

export { API_BASE };