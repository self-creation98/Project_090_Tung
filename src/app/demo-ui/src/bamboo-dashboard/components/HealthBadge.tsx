import React from 'react';

type HealthScore = 'good' | 'attention' | 'risk';

interface HealthBadgeProps {
  score: HealthScore;
}

export const HealthBadge: React.FC<HealthBadgeProps> = ({ score }) => {
  const config = {
    good: { color: 'bg-green-500', label: 'Tốt' },
    attention: { color: 'bg-yellow-400', label: 'Cần chú ý' },
    risk: { color: 'bg-red-500', label: 'Risky' }
  };

  const { color, label } = config[score];

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${color}`}></div>
      <span className="text-[13px] text-gray-700">{label}</span>
    </div>
  );
};
