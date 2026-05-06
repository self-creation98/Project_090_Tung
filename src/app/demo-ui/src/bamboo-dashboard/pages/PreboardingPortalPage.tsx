import React, { useState } from 'react';
import { NewHireLayout } from '../components/NewHireLayout';
import { UploadCloud, CheckCircle2, FileText, AlertCircle } from 'lucide-react';

export const PreboardingPortalPage: React.FC = () => {
  const [documents, setDocuments] = useState([
    { id: 1, name: 'CMND / CCCD (Mặt trước & Mặt sau)', status: 'uploaded' },
    { id: 2, name: 'Bằng cấp / Chứng chỉ', status: 'missing' },
    { id: 3, name: 'Sổ BHXH (Nếu có)', status: 'missing' },
    { id: 4, name: 'Thông tin tài khoản ngân hàng', status: 'uploaded' },
  ]);

  const handleUpload = (id: number) => {
    // Mock upload action
    setDocuments(docs => docs.map(d => d.id === id ? { ...d, status: 'uploaded' } : d));
  };

  const missingCount = documents.filter(d => d.status === 'missing').length;

  return (
    <NewHireLayout>
      <div className="w-full max-w-[800px] mt-12 px-6">
        
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Pre-boarding Portal</h1>
          <p className="text-gray-600">
            Chào mừng bạn đến với công ty! Vui lòng hoàn thành việc nộp các giấy tờ dưới đây trước ngày đi làm đầu tiên để HR chuẩn bị hồ sơ cho bạn nhé.
          </p>
        </div>

        {missingCount > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-amber-800">Bạn còn {missingCount} giấy tờ chưa nộp</h4>
              <p className="text-sm text-amber-700 mt-1">Vui lòng nộp đầy đủ trước ngày 01/06/2024.</p>
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h3 className="font-semibold text-gray-800">Danh sách giấy tờ yêu cầu</h3>
            <span className="text-sm text-gray-500">{documents.length - missingCount}/{documents.length} hoàn thành</span>
          </div>
          
          <div className="divide-y divide-gray-100">
            {documents.map((doc) => (
              <div key={doc.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${doc.status === 'uploaded' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                    {doc.status === 'uploaded' ? <CheckCircle2 className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className={`font-medium ${doc.status === 'uploaded' ? 'text-gray-900' : 'text-gray-700'}`}>{doc.name}</h4>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {doc.status === 'uploaded' ? 'Đã nộp thành công' : 'Chưa nộp'}
                    </p>
                  </div>
                </div>

                <div>
                  {doc.status === 'uploaded' ? (
                    <button className="text-sm font-medium text-gray-500 hover:text-gray-700 px-4 py-2">
                      Xem lại file
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleUpload(doc.id)}
                      className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium text-sm hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
                    >
                      <UploadCloud className="w-4 h-4" />
                      Tải lên
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </NewHireLayout>
  );
};

export default PreboardingPortalPage;
