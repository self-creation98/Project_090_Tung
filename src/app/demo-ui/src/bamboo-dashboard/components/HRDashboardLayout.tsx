import React from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface HRDashboardLayoutProps {
  children: React.ReactNode;
}

export const HRDashboardLayout: React.FC<HRDashboardLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-bamboo-bg flex">
      {/* Sidebar - fixed width 80px */}
      <Sidebar />
      
      {/* Main Content Wrapper - margins left 80px for sidebar */}
      <div className="flex-1 ml-[80px] flex flex-col min-h-screen">
        <TopBar />
        
        {/* Main Content Area */}
        <main 
          className="flex-1 w-full bg-[#F5F5F3]" 
          style={{ backgroundColor: 'var(--color-background-secondary)' }}
        >
          {/* Max width 1440px center, padding 32px 48px */}
          <div className="max-w-[1440px] mx-auto py-8 px-12">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
