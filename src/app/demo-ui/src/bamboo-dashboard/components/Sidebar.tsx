import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, FileText, BarChart2 } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/dashboard', icon: Home, label: 'Trang chủ' },
  { path: '/employees', icon: Users, label: 'Nhân viên đang onboard' },
  { path: '/templates', icon: FileText, label: 'Templates' },
  { path: '/reports', icon: BarChart2, label: 'Báo cáo' },
];

export const Sidebar: React.FC = () => {
  return (
    <aside 
      className="fixed left-0 top-0 h-screen w-[80px] bg-white flex flex-col items-center py-4 z-[60]"
      style={{ borderRight: '0.5px solid var(--color-border-tertiary)' }}
    >
      {/* Logo */}
      <div className="w-16 h-16 bg-gray-100 rounded-xl mb-6 flex items-center justify-center text-gray-400 font-bold">
        Logo
      </div>

      {/* Nav Items */}
      <nav className="flex-1 flex flex-col gap-2 w-full">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `relative group w-full flex justify-center py-3 transition-colors ${
                isActive 
                  ? 'bg-bamboo-activeBg text-bamboo-header' 
                  : 'text-gray-400 hover:bg-gray-50'
              }`
            }
            title={item.label}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-bamboo-primary rounded-r-md"></div>
                )}
                <item.icon className="w-7 h-7" />
                
                {/* Custom Tooltip */}
                <div className="absolute left-16 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
                  {item.label}
                </div>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Profile */}
      <div className="mt-auto pt-4 relative group cursor-pointer">
        <img 
          src="https://api.dicebear.com/7.x/notionists/svg?seed=User" 
          alt="User avatar" 
          className="w-10 h-10 rounded-full border border-gray-200"
        />
        <div className="absolute bottom-12 left-12 w-32 bg-white shadow-lg border border-gray-100 rounded-md py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
          <div className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Cài đặt</div>
          <div className="px-4 py-2 text-sm text-red-600 hover:bg-red-50">Đăng xuất</div>
        </div>
      </div>
    </aside>
  );
};
