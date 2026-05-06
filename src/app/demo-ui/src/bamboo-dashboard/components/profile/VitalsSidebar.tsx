import React from 'react';
import { Phone, Mail, Clock, MapPin, Users, Globe, Hash, Calendar } from 'lucide-react';

export const VitalsSidebar: React.FC = () => {
  return (
    <div className="w-[280px] pt-24 pb-8 flex flex-col gap-6 text-[13px] text-gray-600">
      
      {/* Vitals Section */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-4 text-sm">Vitals</h3>
        
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-gray-400" />
            <span>07911 654321</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-gray-400" />
            <a href="mailto:tung.pham@company.com" className="hover:underline">tung.pham@company.com</a>
          </div>

          <div className="flex items-center gap-3 text-gray-400">
            {/* LinkedIn */}
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="hover:text-[#0A66C2] cursor-pointer"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
            {/* Twitter */}
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="hover:text-[#1DA1F2] cursor-pointer"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
            {/* Facebook */}
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="hover:text-[#1877F2] cursor-pointer"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
          </div>

          <div className="flex items-center gap-3 mt-1">
            <Clock className="w-4 h-4 text-gray-400" />
            <span>2:10 AM local time</span>
          </div>

          <div className="flex items-start gap-3 mt-1">
            <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
            <div>
              <div>Hanoi, Vietnam</div>
              <div className="text-gray-400 text-xs">Full-Time</div>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-1">
            <Users className="w-4 h-4 text-gray-400" />
            <span>Engineering</span>
          </div>

          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-gray-400" />
            <span>APAC</span>
          </div>

          <div className="flex items-center gap-3">
            <Hash className="w-4 h-4 text-gray-400" />
            <span>5</span>
          </div>
        </div>
      </div>

      <hr className="border-gray-200" />

      {/* Hire Date Section */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3 text-sm">Hire Date</h3>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span>May 01, 2024</span>
        </div>
        <div className="text-gray-400 ml-7 mt-0.5">2 days ago</div>
      </div>

    </div>
  );
};
