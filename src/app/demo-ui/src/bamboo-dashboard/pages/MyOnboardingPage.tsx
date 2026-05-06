import React, { useState } from 'react';
import { NewHireLayout } from '../components/NewHireLayout';
import { mockChecklist, ChecklistItem, TaskStatus } from '../mockChecklist';
import { CheckCircle2, Circle, Clock, BotMessageSquare } from 'lucide-react';

export const MyOnboardingPage: React.FC = () => {
  const [tasks, setTasks] = useState<ChecklistItem[]>(mockChecklist);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const doneCount = tasks.filter(t => t.status === 'done').length;
  const progressPct = Math.round((doneCount / tasks.length) * 100);

  const toggleTaskStatus = (id: string) => {
    setTasks(current => current.map(t => {
      if (t.id === id) {
        return { ...t, status: t.status === 'done' ? 'todo' : 'done' };
      }
      return t;
    }));
  };

  // Group tasks by category
  const categories = ['Trước ngày đầu', 'Tuần 1', 'Tuần 2', 'Tháng 1'];

  return (
    <NewHireLayout>
      <div className="w-full max-w-[900px] mt-12 px-6 pb-24">
        
        {/* Welcome & Progress Section */}
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-[#1D9E75] mb-2">Chào buổi sáng, Minh!</h1>
          <p className="text-gray-600 mb-6 text-lg">
            Hôm nay là ngày làm việc thứ 2 của bạn. Chúc bạn một ngày năng suất nhé.
          </p>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <div className="flex justify-between items-end mb-2">
              <div>
                <h3 className="font-bold text-gray-800">Tiến độ Onboarding</h3>
                <p className="text-sm text-gray-500 mt-1">Bạn đã hoàn thành {doneCount}/{tasks.length} nhiệm vụ</p>
              </div>
              <span className="text-2xl font-bold text-[#1D9E75]">{progressPct}%</span>
            </div>
            <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#1D9E75] transition-all duration-500 ease-in-out" 
                style={{ width: `${progressPct}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Checklist Section */}
        <div className="space-y-8">
          {categories.map(category => {
            const categoryTasks = tasks.filter(t => t.category === category);
            if (categoryTasks.length === 0) return null;

            return (
              <div key={category}>
                <h2 className="text-xl font-bold text-gray-800 mb-4">{category}</h2>
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="divide-y divide-gray-100">
                    {categoryTasks.map(task => (
                      <div 
                        key={task.id} 
                        className={`p-5 flex gap-4 transition-colors hover:bg-gray-50 cursor-pointer ${task.status === 'done' ? 'opacity-60 bg-gray-50/50' : ''}`}
                        onClick={() => toggleTaskStatus(task.id)}
                      >
                        <div className="mt-0.5">
                          {task.status === 'done' ? (
                            <CheckCircle2 className="w-6 h-6 text-[#1D9E75]" />
                          ) : task.status === 'in_progress' ? (
                            <div className="w-6 h-6 rounded-full border-2 border-amber-400 flex items-center justify-center">
                              <div className="w-2.5 h-2.5 bg-amber-400 rounded-full"></div>
                            </div>
                          ) : (
                            <Circle className="w-6 h-6 text-gray-300" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className={`font-semibold text-[15px] ${task.status === 'done' ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                            {task.title}
                          </h4>
                          {task.description && (
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>
                          )}
                          <div className="flex items-center gap-4 mt-3">
                            <span className="flex items-center gap-1.5 text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md">
                              <Clock className="w-3.5 h-3.5" />
                              Hạn: {task.dueDate}
                            </span>
                            {task.status === 'in_progress' && (
                              <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                                Đang thực hiện
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating AI Chatbot Button */}
      <div className="fixed bottom-8 right-8 z-50">
        {isChatOpen ? (
          <div className="bg-white w-[380px] h-[550px] rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300">
            {/* Header */}
            <div className="bg-[#1D9E75] p-4 flex justify-between items-center text-white">
              <div className="flex items-center gap-2">
                <BotMessageSquare className="w-5 h-5" />
                <span className="font-semibold">HR Copilot</span>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-white hover:text-green-100 p-1">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            
            {/* Chat Area */}
            <div className="flex-1 bg-gray-50 p-4 overflow-y-auto">
              <div className="flex gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#1D9E75] flex-shrink-0 flex items-center justify-center text-white">
                  <BotMessageSquare className="w-4 h-4" />
                </div>
                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-200 text-sm text-gray-700 shadow-sm">
                  Chào Minh! Mình là trợ lý AI. Trong checklist của bạn, **Security Training** đang tới hạn vào ngày mai. Bạn có muốn mình gửi link khóa học không?
                </div>
              </div>
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Hỏi bất cứ điều gì..." 
                  className="flex-1 bg-gray-100 border-none rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D9E75]"
                />
                <button className="bg-[#1D9E75] text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#168561] transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => setIsChatOpen(true)}
            className="w-14 h-14 bg-[#1D9E75] rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
          >
            <BotMessageSquare className="w-6 h-6" />
          </button>
        )}
      </div>
    </NewHireLayout>
  );
};

export default MyOnboardingPage;
