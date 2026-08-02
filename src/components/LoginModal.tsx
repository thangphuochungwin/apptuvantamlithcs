import React, { useState } from 'react';
import { KeyRound, UserCheck, ShieldCheck, Sparkles, X } from 'lucide-react';
import { User } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLoginWithCode = async (selectedCode: string) => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: selectedCode }),
      });

      const data = await res.json();
      if (data.success) {
        localStorage.setItem('user_id', data.user.id);
        onLoginSuccess(data.user);
        onClose();
      } else {
        setError(data.message || 'Mã đăng nhập không đúng.');
      }
    } catch (err) {
      setError('Lỗi kết nối máy chủ xác thực.');
    } finally {
      setLoading(false);
    }
  };

  const sampleUsers = [
    { code: 'HS2026001', name: 'Nguyễn Văn An', role: 'Học sinh Khối 6 (Lớp 6A1)' },
    { code: 'HS2026002', name: 'Trần Thị Mai', role: 'Học sinh Khối 7 (Lớp 7B2)' },
    { code: 'HS2026003', name: 'Lê Hoàng Minh', role: 'Học sinh Khối 8 (Lớp 8A3)' },
    { code: 'HS2026004', name: 'Phạm Linh Chi', role: 'Học sinh Khối 9 (Lớp 9A1)' },
    { code: 'GV2026001', name: 'Cô Hoàng Thị Thu', role: 'Chuyên Viên Tư Vấn Tâm Lý' },
    { code: 'GV2026002', name: 'Thầy Nguyễn Đức Trí', role: 'Ban Giám Hiệu / Trưởng Ban' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#FDFCF8] rounded-3xl max-w-md w-full shadow-2xl border border-[#E5E2D5] overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#8E9775] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 text-white rounded-xl">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Xác Thực Nhanh & Đổi Vai Trò</h3>
              <p className="text-xs text-white/90">Chọn tài khoản kiểm thử hệ thống tư vấn</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/80 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-[#FFF5F3] border border-[#E28F83]/40 text-[#8A3A30] text-xs rounded-xl font-medium">
              {error}
            </div>
          )}

          {/* Form manual code */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLoginWithCode(code);
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-bold text-[#5A5A4D] uppercase tracking-wider mb-1">
                Nhập Mã Học Sinh / Giáo Viên:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="VD: HS2026001 hoặc GV2026001"
                  className="flex-1 px-3.5 py-2.5 bg-[#F8F7F3] border border-[#E5E2D5] rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#8E9775] focus:outline-none text-[#4A4A40]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2.5 bg-[#8E9775] hover:bg-[#778060] text-white font-bold rounded-xl text-xs transition-colors"
                >
                  Đăng Nhập
                </button>
              </div>
            </div>
          </form>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-[#E5E2D5]"></div>
            <span className="flex-shrink mx-3 text-[11px] font-bold text-[#8C8C7E] uppercase tracking-wider">
              Hoặc chọn 1-Click mẫu
            </span>
            <div className="flex-grow border-t border-[#E5E2D5]"></div>
          </div>

          {/* Quick list accounts */}
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {sampleUsers.map((u) => (
              <button
                key={u.code}
                onClick={() => handleLoginWithCode(u.code)}
                className="w-full text-left p-3 rounded-2xl border border-[#E5E2D5] bg-white hover:border-[#8E9775] hover:bg-[#F2F0E8] transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#5A5A4D]">{u.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 bg-[#F8F7F3] text-[#8C8C7E] rounded-md font-mono border border-[#E5E2D5]">
                      {u.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8C8C7E] mt-0.5">{u.role}</p>
                </div>
                <Sparkles className="w-4 h-4 text-[#8C8C7E] group-hover:text-[#8E9775] transition-colors" />
              </button>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};
