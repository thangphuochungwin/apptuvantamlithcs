import React from 'react';
import { HeartHandshake, ShieldAlert, UserCheck, BookOpen, Database, Lock, LogOut } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User | null;
  activeView: 'student' | 'teacher' | 'database';
  setActiveView: (view: 'student' | 'teacher' | 'database') => void;
  onOpenSOS: () => void;
  onSwitchUserClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeView,
  setActiveView,
  onOpenSOS,
  onSwitchUserClick,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FDFCF8]/95 backdrop-blur-md border-b border-[#E5E2D5] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveView('student')}>
            <div className="w-10 h-10 rounded-xl bg-[#8E9775] flex items-center justify-center text-white font-bold text-xl shadow-xs">
              ♥
            </div>
            <div>
              <span className="text-lg font-bold text-[#5A5A4D]">
                Lắng Nghe Học Đường
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium px-2.5 py-0.5 bg-[#F2F0E8] text-[#5A5A4D] border border-[#E5E2D5] rounded-lg">
                Tư Vấn Tâm Lý
              </span>
            </div>
          </div>

          {/* Center Nav Views */}
          <div className="hidden md:flex items-center gap-1 bg-[#F2F0E8] p-1 rounded-xl border border-[#E5E2D5]">
            <button
              onClick={() => setActiveView('student')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                activeView === 'student'
                  ? 'bg-[#E9E6D9] text-[#5A5A4D] shadow-xs font-bold'
                  : 'text-[#8C8C7E] hover:text-[#5A5A4D]'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#8E9775]" />
              Giao Diện Học Sinh
            </button>

            <button
              onClick={() => setActiveView('teacher')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                activeView === 'teacher'
                  ? 'bg-[#E9E6D9] text-[#5A5A4D] shadow-xs font-bold'
                  : 'text-[#8C8C7E] hover:text-[#5A5A4D]'
              }`}
            >
              <UserCheck className="w-4 h-4 text-[#8E9775]" />
              Dashboard Chuyên Gia
            </button>

            <button
              onClick={() => setActiveView('database')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                activeView === 'database'
                  ? 'bg-[#E9E6D9] text-[#5A5A4D] shadow-xs font-bold'
                  : 'text-[#8C8C7E] hover:text-[#5A5A4D]'
              }`}
            >
              <Database className="w-4 h-4 text-[#8E9775]" />
              Bước 1: SQL Supabase
            </button>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* SOS Emergency Button */}
            <button
              onClick={onOpenSOS}
              className="px-4 py-1.5 bg-[#E28F83] hover:bg-[#C9756A] text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs active:scale-95 transition-all"
            >
              <ShieldAlert className="w-4 h-4 animate-bounce" />
              <span>SOS ALERT: KHẨN CẤP</span>
            </button>

            {/* Current Account / Role Switcher */}
            <button
              onClick={onSwitchUserClick}
              className="flex items-center gap-2.5 px-3 py-1.5 bg-[#F2F0E8] hover:bg-[#E9E6D9] border border-[#E5E2D5] rounded-xl text-[#5A5A4D] transition-colors"
              title="Đổi tài khoản kiểm thử"
            >
              <img
                src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100'}
                alt="Avatar"
                className="w-7 h-7 rounded-full object-cover border-2 border-[#D6DBC2]"
              />
              <div className="text-left hidden lg:block">
                <p className="text-xs font-bold leading-tight text-[#5A5A4D]">{currentUser?.full_name || 'Học sinh'}</p>
                <p className="text-[10px] uppercase text-[#8C8C7E] leading-tight">
                  {currentUser?.role === 'student'
                    ? `Lớp ${currentUser.class_name}`
                    : currentUser?.role === 'counselor'
                    ? 'Chuyên gia tư vấn'
                    : 'Giáo Viên'}
                </p>
              </div>
              <LogOut className="w-3.5 h-3.5 text-[#8C8C7E] ml-1" />
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Nav Subbar */}
      <div className="md:hidden flex items-center justify-around bg-[#F2F0E8] border-t border-[#E5E2D5] py-2 text-xs">
        <button
          onClick={() => setActiveView('student')}
          className={`px-3 py-1 rounded-lg font-medium ${
            activeView === 'student' ? 'bg-[#8E9775] text-white' : 'text-[#8C8C7E]'
          }`}
        >
          Học Sinh
        </button>
        <button
          onClick={() => setActiveView('teacher')}
          className={`px-3 py-1 rounded-lg font-medium ${
            activeView === 'teacher' ? 'bg-[#8E9775] text-white' : 'text-[#8C8C7E]'
          }`}
        >
          Giáo Viên
        </button>
        <button
          onClick={() => setActiveView('database')}
          className={`px-3 py-1 rounded-lg font-medium ${
            activeView === 'database' ? 'bg-[#8E9775] text-white' : 'text-[#8C8C7E]'
          }`}
        >
          SQL Step 1
        </button>
      </div>
    </header>
  );
};
