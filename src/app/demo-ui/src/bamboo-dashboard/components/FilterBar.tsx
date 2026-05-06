import React from 'react';
import { Filter, Users, ChevronDown, MoreHorizontal } from 'lucide-react';

export const FilterBar: React.FC = () => {
  return (
    <div className="bg-white rounded-xl border-[0.5px] border-gray-200 p-4 mb-4 flex items-center justify-between shadow-sm">
      {/* Left Cluster */}
      <div className="flex items-center gap-3">
        <button className="w-9 h-9 rounded-full border-[0.5px] border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors">
          <Filter className="w-4 h-4" />
        </button>
        
        <button className="flex items-center gap-2 px-3.5 py-2 rounded-full border-[0.5px] border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
          Tất cả onboarding
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </button>
        
        <div className="flex items-center gap-1.5 ml-2 text-sm text-gray-500">
          <Users className="w-4 h-4" />
          <span>89</span>
        </div>
      </div>

      {/* Right Cluster */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Trạng thái</span>
          <button className="flex items-center gap-2 px-3.5 py-2 rounded-full border-[0.5px] border-gray-200 font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Đang onboard
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
        </div>
        
        <button className="w-9 h-9 rounded-full border-[0.5px] border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
