import React from 'react';

interface ProgressBarProps {
  percentage: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ percentage }) => {
  return (
    <div className="flex items-center gap-3 w-full">
      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-bamboo-primary rounded-full" 
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-[13px] text-gray-700 w-8">{percentage}%</span>
    </div>
  );
};
