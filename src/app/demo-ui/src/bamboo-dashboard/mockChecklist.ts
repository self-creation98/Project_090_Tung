export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface ChecklistItem {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  category: 'Trước ngày đầu' | 'Tuần 1' | 'Tuần 2' | 'Tháng 1';
  owner: string;
  dueDate: string;
}

export const mockChecklist: ChecklistItem[] = [
  {
    id: 'T1',
    title: 'Nộp giấy tờ tùy thân',
    description: 'Bản sao CMND/CCCD và Bằng cấp liên quan',
    status: 'done',
    category: 'Trước ngày đầu',
    owner: 'Minh',
    dueDate: '2024-05-01'
  },
  {
    id: 'T2',
    title: 'Đọc Sổ tay Nhân viên',
    description: 'Đọc kỹ các quy định về bảo mật và văn hóa công ty',
    status: 'in_progress',
    category: 'Tuần 1',
    owner: 'Minh',
    dueDate: '2024-05-05'
  },
  {
    id: 'T3',
    title: 'Setup môi trường làm việc',
    description: 'Cài đặt IDE, xin quyền access GitHub và Jira từ IT',
    status: 'todo',
    category: 'Tuần 1',
    owner: 'Minh',
    dueDate: '2024-05-06'
  },
  {
    id: 'T4',
    title: 'Họp 1-on-1 với Quản lý',
    description: 'Gặp anh Hùng để thảo luận mục tiêu 30-60-90 ngày',
    status: 'todo',
    category: 'Tuần 1',
    owner: 'Minh',
    dueDate: '2024-05-07'
  },
  {
    id: 'T5',
    title: 'Hoàn thành khóa Security Training',
    description: 'Khóa học bắt buộc trên hệ thống LMS',
    status: 'todo',
    category: 'Tuần 2',
    owner: 'Minh',
    dueDate: '2024-05-14'
  }
];
