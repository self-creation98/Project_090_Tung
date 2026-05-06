import React from 'react';
import { MessageSquarePlus } from 'lucide-react';

export const AskAIButton: React.FC = () => {
  return (
    <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-bamboo-primary text-bamboo-header font-medium hover:bg-bamboo-activeBg transition-colors shadow-sm">
      <MessageSquarePlus className="w-5 h-5 text-bamboo-primary" />
      <span>Hỏi AI</span>
    </button>
  );
};
