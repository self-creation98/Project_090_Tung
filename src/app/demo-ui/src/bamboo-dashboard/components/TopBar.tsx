import React from 'react';
import { Search, Bell, HelpCircle, Settings } from 'lucide-react';
import { AskAIButton } from './AskAIButton';

export const TopBar: React.FC = () => {
  return (
    <header 
      className="sticky top-0 z-50 flex items-center justify-between bg-white px-8 h-16"
      style={{ borderBottom: '0.5px solid var(--color-border-tertiary)' }}
    >
      {/* Left - Empty space for sidebar logo */}
      <div className="w-10"></div>

      {/* Center - Search Bar */}
      <div className="flex-1 max-w-[480px]">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:bg-white focus:ring-1 focus:ring-bamboo-primary focus:border-bamboo-primary sm:text-sm transition duration-150 ease-in-out"
            placeholder="Tìm NV, tài liệu, task..."
          />
        </div>
      </div>

      {/* Right - Icons & Ask AI */}
      <div className="flex items-center gap-3">
        <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors relative">
          <Bell className="w-5 h-5" />
          {/* Badge Example */}
          <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
        </button>
        <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
          <HelpCircle className="w-5 h-5" />
        </button>
        <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
          <Settings className="w-5 h-5" />
        </button>
        
        <AskAIButton />
      </div>
    </header>
  );
};
