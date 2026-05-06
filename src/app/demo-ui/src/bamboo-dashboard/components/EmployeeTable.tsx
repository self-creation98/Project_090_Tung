import React from 'react';
import { Employee } from '../mockEmployees';
import { EmployeeRow } from './EmployeeRow';

interface EmployeeTableProps {
  employees: Employee[];
  isLoading?: boolean;
}

export const EmployeeTable: React.FC<EmployeeTableProps> = ({ employees, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-8 text-center text-gray-500">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm py-16 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">👥</span>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có NV onboarding</h3>
        <p className="text-gray-500 mb-6 text-sm">Hãy bắt đầu bằng cách thêm nhân viên mới vào hệ thống.</p>
        <button className="px-4 py-2 bg-white border-2 border-bamboo-primary text-bamboo-header font-medium rounded-full hover:bg-bamboo-activeBg transition-colors">
          + Thêm NV mới
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#E8E8E6] text-[13px] font-medium text-gray-600 border-b-[0.5px] border-gray-200">
              <th className="py-3 px-6 w-[60px] font-medium">Ảnh</th>
              <th className="py-3 px-2 w-[200px] font-medium">Tên</th>
              <th className="py-3 px-2 w-[160px] font-medium">Vai trò</th>
              <th className="py-3 px-2 w-[120px] font-medium">Bắt đầu</th>
              <th className="py-3 px-2 w-[140px] font-medium">Stage</th>
              <th className="py-3 px-2 w-[160px] font-medium">Tiến độ</th>
              <th className="py-3 px-2 w-[120px] font-medium">Health</th>
              <th className="py-3 px-6 w-[80px]"></th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <EmployeeRow key={emp.id} employee={emp} />
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Footer */}
      <div className="py-4 px-6 border-t border-gray-200 flex items-center justify-between text-sm text-gray-500 bg-white">
        <div>Trang 1 / 5</div>
        <div className="flex gap-2">
          <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50">Trước</button>
          <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">Sau</button>
        </div>
      </div>
    </div>
  );
};
