import React from 'react';
import { Plus } from 'lucide-react';

interface ViewToggleProps {
  activeView: 'list' | 'kanban';
  onViewChange: (view: 'list' | 'kanban') => void;
}

export const ViewToggle: React.FC<ViewToggleProps> = ({ activeView, onViewChange }) => {
  return (
    <div className="flex items-center justify-between mb-8">
      {/* Left - Add Button */}
      <button className="flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-[#1D9E75] rounded-full text-[#0F6E56] font-medium hover:bg-bamboo-activeBg transition-colors shadow-sm">
        <div className="bg-[#1D9E75] text-white rounded-full w-5 h-5 flex items-center justify-center">
          <Plus className="w-4 h-4" />
        </div>
        <span>NV mới</span>
      </button>

      {/* Right - View Toggle */}
      <div className="flex items-center gap-8">
        <button 
          onClick={() => onViewChange('list')}
          className={`pb-2 text-sm font-medium transition-colors ${
            activeView === 'list' 
              ? 'text-gray-900 border-b-2 border-[#1D9E75]' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          List
        </button>
        <button 
          onClick={() => onViewChange('kanban')}
          className={`pb-2 text-sm font-medium transition-colors ${
            activeView === 'kanban' 
              ? 'text-gray-900 border-b-2 border-[#1D9E75]' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Kanban
        </button>
      </div>
    </div>
  );
};
