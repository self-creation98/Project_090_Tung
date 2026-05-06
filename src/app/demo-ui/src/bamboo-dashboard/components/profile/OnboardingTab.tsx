import React from 'react';
import { LayoutList } from 'lucide-react';

export const OnboardingTab: React.FC = () => {
  return (
    <div className="flex-1 pt-8 pb-12">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6 text-[#367C2B]">
        <LayoutList className="w-6 h-6" />
        <h2 className="text-xl font-serif font-bold">Onboarding</h2>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
        {/* Card Header */}
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-serif font-bold text-[#367C2B]">Onboarding Tasks</h3>
        </div>

        {/* Empty State */}
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
          <div className="w-32 h-32 mb-6 opacity-30">
            {/* Simple SVG illustration matching the vibe */}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="w-full h-full text-gray-400">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
              <path d="M16 13H8" />
              <path d="M16 17H8" />
              <path d="M10 9H8" />
            </svg>
          </div>
          
          <h4 className="text-xl font-serif font-bold text-gray-700 mb-2">Almost there</h4>
          <p className="text-gray-500 max-w-sm">
            All onboarding tasks have been completed or there are no tasks assigned yet.
          </p>
        </div>
      </div>
    </div>
  );
};
