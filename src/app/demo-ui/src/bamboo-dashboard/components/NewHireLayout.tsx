import React from 'react';
import { Bell, HelpCircle, Settings, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface NewHireLayoutProps {
  children: React.ReactNode;
}

export const NewHireLayout: React.FC<NewHireLayoutProps> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#F5F5F3] flex flex-col font-sans text-gray-800">
      
      {/* Top Navbar */}
      <header className="h-16 bg-[#0F6E56] flex items-center justify-between px-6 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-8">
          <div className="text-white font-serif font-bold text-xl tracking-tight">OnBoard AI</div>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link 
              to="/my-onboarding" 
              className={`text-sm font-medium transition-colors ${location.pathname === '/my-onboarding' ? 'text-white border-b-2 border-white pb-1' : 'text-green-100 hover:text-white'}`}
            >
              My Onboarding
            </Link>
            <Link 
              to="/pre-boarding" 
              className={`text-sm font-medium transition-colors ${location.pathname === '/pre-boarding' ? 'text-white border-b-2 border-white pb-1' : 'text-green-100 hover:text-white'}`}
            >
              Pre-boarding
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button className="text-green-100 hover:text-white transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-[#0F6E56]"></span>
          </button>
          <button className="text-green-100 hover:text-white transition-colors">
            <HelpCircle className="w-5 h-5" />
          </button>
          <button className="text-green-100 hover:text-white transition-colors">
            <Settings className="w-5 h-5" />
          </button>
          
          <div className="w-8 h-8 rounded-full bg-[#1D9E75] flex items-center justify-center text-white font-medium ml-2 cursor-pointer shadow-sm border border-[#347A2B]">
            M
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center">
        {children}
      </main>
      
    </div>
  );
};
