import React, { useState } from 'react';
import { HRDashboardLayout } from '../components/HRDashboardLayout';
import { ViewToggle } from '../components/ViewToggle';
import { FilterBar } from '../components/FilterBar';
import { EmployeeTable } from '../components/EmployeeTable';
import { mockEmployees } from '../mockEmployees';
import { ExternalLink } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [activeView, setActiveView] = useState<'list' | 'kanban'>('list');

  return (
    <HRDashboardLayout>
      {/* Page Header */}
      <div className="flex items-end justify-between mb-6">
        <h1 className="text-[40px] font-medium text-bamboo-header font-serif leading-none">
          Onboarding
        </h1>
        <a 
          href="#" 
          className="flex items-center gap-1 text-[13px] text-[#185FA5] hover:underline mb-2"
        >
          <ExternalLink className="w-3 h-3" />
          Truy cập nhanh
        </a>
      </div>

      {/* Action Row */}
      <ViewToggle activeView={activeView} onViewChange={setActiveView} />

      {activeView === 'list' ? (
        <>
          {/* Filter Row */}
          <FilterBar />
          
          {/* Data Table */}
          <EmployeeTable employees={mockEmployees} />
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500 shadow-sm h-[400px] flex items-center justify-center">
          Kanban view is under construction...
        </div>
      )}
    </HRDashboardLayout>
  );
};

export default DashboardPage;
