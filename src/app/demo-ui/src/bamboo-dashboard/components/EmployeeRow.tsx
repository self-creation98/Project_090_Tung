import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Employee } from '../mockEmployees';
import { ProgressBar } from './ProgressBar';
import { HealthBadge } from './HealthBadge';

interface EmployeeRowProps {
  employee: Employee;
}

export const EmployeeRow: React.FC<EmployeeRowProps> = ({ employee }) => {
  const navigate = useNavigate();

  // Format date D/M/YYYY
  const startDate = new Date(employee.start_date);
  const formattedDate = `${startDate.getDate()}/${startDate.getMonth() + 1}/${startDate.getFullYear()}`;

  // Format stage label
  const getStageLabel = (week: number) => {
    if (week === 0) return 'Pre-board';
    if (week >= 5) return 'Probation';
    return `Tuần ${week}`;
  };

  return (
    <tr 
      className="border-b-[0.5px] border-gray-200 hover:bg-[#F5F5F3] transition-colors cursor-pointer group"
      onClick={() => navigate(`/employees/${employee.id}`)}
    >
      {/* Ảnh */}
      <td className="py-4 px-6 w-[60px]">
        <img 
          src={employee.avatar_url} 
          alt={employee.full_name} 
          className="w-8 h-8 rounded-full border border-gray-200"
        />
      </td>
      
      {/* Tên */}
      <td className="py-4 px-2 w-[200px]">
        <div className="font-medium text-gray-900 truncate">
          {employee.full_name}
        </div>
      </td>
      
      {/* Vai trò */}
      <td className="py-4 px-2 w-[160px]">
        <div className="text-[13px] text-gray-600 truncate">
          {employee.job_title}
        </div>
      </td>
      
      {/* Bắt đầu */}
      <td className="py-4 px-2 w-[120px]">
        <div className="text-[13px] text-gray-600">
          {formattedDate}
        </div>
      </td>
      
      {/* Stage */}
      <td className="py-4 px-2 w-[140px]">
        <div className="text-[13px] text-gray-700">
          {getStageLabel(employee.current_week)}
        </div>
      </td>
      
      {/* Tiến độ */}
      <td className="py-4 px-2 w-[160px]">
        <ProgressBar percentage={employee.completion_percentage} />
      </td>
      
      {/* Health */}
      <td className="py-4 px-2 w-[120px]">
        <HealthBadge score={employee.health_score} />
      </td>
      
      {/* Action */}
      <td className="py-4 px-6 w-[80px] text-right relative">
        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors focus:outline-none">
          <MoreHorizontal className="w-5 h-5" />
        </button>
        {/* Dropdown would go here, omitting for layout mockup simplicity or add simple hover state */}
      </td>
    </tr>
  );
};
