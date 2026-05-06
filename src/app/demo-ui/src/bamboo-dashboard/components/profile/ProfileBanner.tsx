import React from 'react';
import { ChevronDown, MoreHorizontal } from 'lucide-react';

interface ProfileBannerProps {
  fullName: string;
  avatarUrl: string;
}

export const ProfileBanner: React.FC<ProfileBannerProps> = ({ fullName, avatarUrl }) => {
  const tabs = ['Personal', 'Job', 'Time Off', 'Emergency', 'Performance', 'Training', 'More'];

  return (
    <div className="relative mt-4">
      {/* Green Banner Background */}
      <div className="bg-[#367C2B] rounded-t-2xl h-[180px] w-full px-8 pt-8 pb-4 flex flex-col justify-between">
        
        {/* Top Header Row */}
        <div className="flex justify-between items-start ml-[220px]">
          <h1 className="text-3xl font-bold text-white font-serif">{fullName}</h1>
          
          <div className="flex gap-3">
            <button className="flex items-center gap-2 bg-white text-[#367C2B] px-4 py-2 rounded-full font-medium text-sm hover:bg-gray-50 transition-colors shadow-sm">
              Request a Change
              <ChevronDown className="w-4 h-4" />
            </button>
            <button className="flex items-center justify-center bg-white text-gray-700 w-9 h-9 rounded-full hover:bg-gray-50 transition-colors shadow-sm">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Bottom Tabs */}
        <div className="flex gap-8 ml-[220px] mt-auto">
          {tabs.map((tab, idx) => (
            <button 
              key={tab} 
              className={`text-white text-sm font-medium pb-2 flex items-center gap-1 opacity-90 hover:opacity-100 ${tab === 'More' ? '' : 'border-transparent'}`}
            >
              {tab}
              {tab === 'More' && <ChevronDown className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* Overlapping Avatar */}
      <div className="absolute top-6 left-8">
        <div className="w-[180px] h-[180px] bg-gray-400 rounded-[2rem] border-4 border-[#F5F5F3] shadow-sm overflow-hidden flex items-center justify-center">
          {/* Using gray placeholder avatar or the real image if provided */}
          {avatarUrl ? (
            <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
          ) : (
            <svg viewBox="0 0 24 24" fill="white" className="w-32 h-32 opacity-80">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};
