import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, Phone, Send, CheckCircle2, X } from 'lucide-react';
import { SOSNotification } from '../types';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentClass: string;
  onSOSSent: (alert: SOSNotification) => void;
}

export const SOSModal: React.FC<SOSModalProps> = ({
  isOpen,
  onClose,
  studentClass,
  onSOSSent,
}) => {
  const [location, setLocation] = useState(`Lớp ${studentClass} / Hành lang`);
  const [reason, setReason] = useState('Em đang bị đe dọa / Uy hiếp tinh thần cần trợ giúp gấp');
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);

  if (!isOpen) return null;

  const handleTriggerSOS = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/sos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': localStorage.getItem('user_id') || 'user-hs-1',
        },
        body: JSON.stringify({
          location,
          trigger_reason: reason,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessData(data);
        onSOSSent(data.sosAlert);
      } else {
        alert(data.message || 'Lỗi phát tín hiệu SOS');
      }
    } catch (err) {
      alert('Không thể kết nối máy chủ SOS khẩn cấp.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#FDFCF8] rounded-3xl max-w-lg w-full shadow-2xl border-2 border-[#E28F83] overflow-hidden">
        {/* Header RED/CORAL */}
        <div className="bg-[#E28F83] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl animate-pulse">
              <ShieldAlert className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold uppercase tracking-wider">Cảnh Báo Khẩn Cấp (SOS)</h3>
              <p className="text-xs text-white/90">Bảo vệ an toàn & Hỗ trợ tâm lý tức thì</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {!successData ? (
            <form onSubmit={handleTriggerSOS} className="space-y-4">
              <div className="bg-[#FFF5F3] border border-[#E28F83]/40 rounded-xl p-4 text-sm text-[#8A3A30] flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#E28F83] shrink-0 mt-0.5" />
                <p>
                  <strong>Lưu ý quan trọng:</strong> Nút SOS dùng cho trường hợp bị đe dọa, bạo lực học đường, khủng hoảng tinh thần nặng hoặc nguy cơ tự hại. Tín hiệu sẽ truyền thẳng đến Ban Giám Hiệu & Chuyên viên Tư vấn.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5A5A4D] mb-1">
                  Vị trí của em trong trường:
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F7F3] border border-[#E5E2D5] rounded-xl text-[#4A4A40] focus:ring-2 focus:ring-[#E28F83] focus:outline-none"
                  placeholder="VD: Lớp 7B2 / Khu vực nhà vệ sinh / Sân bóng"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#5A5A4D] mb-1">
                  Mô tả vắn tắt tình huống:
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-[#F8F7F3] border border-[#E5E2D5] rounded-xl text-[#4A4A40] focus:ring-2 focus:ring-[#E28F83] focus:outline-none"
                  placeholder="Em đang bị ép buộc hoặc gặp nguy hiểm..."
                  required
                ></textarea>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 border border-[#E5E2D5] rounded-xl font-semibold text-[#5A5A4D] hover:bg-[#F2F0E8] transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-[#E28F83] hover:bg-[#C9756A] text-white rounded-xl font-bold shadow-xs flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
                >
                  {loading ? (
                    'Đang kết nối...'
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Phát Tín Hiệu SOS Ngay
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5 text-center">
              <div className="w-16 h-16 bg-[#F2F0E8] text-[#8E9775] rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-[#5A5A4D] mb-1">Đã Phát Tín Hiệu SOS Thành Công!</h4>
                <p className="text-sm text-[#8C8C7E]">
                  Thầy Cô Ban Giám Hiệu và Chuyên viên Tư vấn đã nhận cảnh báo vị trí của em và đang khẩn trương hỗ trợ.
                </p>
              </div>

              <div className="bg-[#F8F7F3] border border-[#E5E2D5] rounded-xl p-4 text-left space-y-2">
                <p className="text-xs font-bold uppercase text-[#8C8C7E] tracking-wider">
                  Tổng đài Hỗ trợ Trực tiếp:
                </p>
                {successData.emergencyHotlines?.map((h: any, i: number) => (
                  <div key={i} className="flex items-center justify-between text-sm py-1 border-b border-[#E5E2D5] last:border-0">
                    <span className="text-[#5A5A4D] font-medium">{h.label}:</span>
                    <a href={`tel:${h.number}`} className="font-bold text-[#E28F83] flex items-center gap-1 hover:underline">
                      <Phone className="w-3.5 h-3.5" /> {h.number}
                    </a>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setSuccessData(null);
                  onClose();
                }}
                className="w-full py-3 bg-[#8E9775] hover:bg-[#778060] text-white font-semibold rounded-xl transition-colors"
              >
                Đóng Cửa Sổ
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
