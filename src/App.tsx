import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { StudentPortal } from './components/StudentPortal';
import { TeacherPortal } from './components/TeacherPortal';
import { Step1DatabaseViewer } from './components/Step1DatabaseViewer';
import { SOSModal } from './components/SOSModal';
import { LoginModal } from './components/LoginModal';
import { User, SOSNotification } from './types';
import { Heart, Phone, ShieldCheck } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState<'student' | 'teacher' | 'database'>('student');
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'user-hs-1',
    student_code: 'HS2026001',
    full_name: 'Nguyễn Văn An',
    class_name: '6A1',
    role: 'student',
    email: 'an.nguyen@thcs.edu.vn',
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  });

  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  useEffect(() => {
    // Check local storage for existing session
    const storedUserId = localStorage.getItem('user_id');
    if (storedUserId) {
      fetch('/api/auth/me', {
        headers: { 'x-user-id': storedUserId },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.user) {
            setCurrentUser(data.user);
          }
        })
        .catch((err) => console.error(err));
    }
  }, []);

  const handleUserLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'teacher' || user.role === 'counselor' || user.role === 'admin') {
      setActiveView('teacher');
    } else {
      setActiveView('student');
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-[#4A4A40] font-sans flex flex-col justify-between">
      <div>
        {/* Navigation Header */}
        <Navbar
          currentUser={currentUser}
          activeView={activeView}
          setActiveView={setActiveView}
          onOpenSOS={() => setIsSOSOpen(true)}
          onSwitchUserClick={() => setIsLoginOpen(true)}
        />

        {/* Main Content Area */}
        <main className="pb-12">
          {activeView === 'student' && (
            <StudentPortal currentUser={currentUser} onOpenSOS={() => setIsSOSOpen(true)} />
          )}

          {activeView === 'teacher' && <TeacherPortal currentUser={currentUser} />}

          {activeView === 'database' && <Step1DatabaseViewer />}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-[#F2F0E8] text-[#5A5A4D] border-t border-[#E5E2D5] py-8 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#8E9775] text-white flex items-center justify-center font-bold shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-[#5A5A4D]">Hệ Thống Tư Vấn Tâm Lý Học Đường THCS</p>
              <p className="text-[11px] text-[#8C8C7E]">Không gian an toàn, lắng nghe & bảo mật cho học sinh</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[#5A5A4D]">
            <span className="flex items-center gap-1.5 font-bold text-[#E28F83] bg-[#FFF5F3] px-2.5 py-1 rounded-lg border border-[#E28F83]/30">
              <Phone className="w-3.5 h-3.5" /> Tổng đài trẻ em: <strong>111</strong>
            </span>
            <span className="text-[#E5E2D5]">•</span>
            <span>Hotline BGH: <strong>0988.123.456</strong></span>
            <span className="text-[#E5E2D5]">•</span>
            <span>Phòng Tư Vấn: Tầng 2 - Khối Nhà A</span>
          </div>
        </div>
      </footer>

      {/* Emergency SOS Modal */}
      <SOSModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        studentClass={currentUser.class_name}
        onSOSSent={() => {}}
      />

      {/* Quick Login / Role Switcher Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleUserLogin}
      />
    </div>
  );
}
