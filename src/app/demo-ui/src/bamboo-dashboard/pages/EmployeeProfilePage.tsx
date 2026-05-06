import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { HRDashboardLayout } from '../components/HRDashboardLayout';
import { ProfileBanner } from '../components/profile/ProfileBanner';
import { VitalsSidebar } from '../components/profile/VitalsSidebar';
import { OnboardingTab } from '../components/profile/OnboardingTab';
import { mockEmployees } from '../mockEmployees';

export const EmployeeProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  
  // In a real app, you would fetch the employee data here
  // For demo, we just find the employee or fallback to the first one
  const employee = mockEmployees.find(e => e.id === id) || mockEmployees[0];

  if (!employee) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <HRDashboardLayout>
      <div className="max-w-[1200px] mx-auto w-full">
        {/* Top Banner section */}
        <ProfileBanner 
          fullName={employee.full_name} 
          avatarUrl={employee.avatar_url} 
        />

        {/* Two-column layout below banner */}
        <div className="flex gap-12 px-8">
          {/* Left Column: Vitals */}
          <VitalsSidebar />

          {/* Right Column: Tab Content (Onboarding) */}
          <OnboardingTab />
        </div>
      </div>
    </HRDashboardLayout>
  );
};

export default EmployeeProfilePage;
