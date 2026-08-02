import React, { useState, useEffect } from 'react';
import {
  Send,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  MessageSquare,
  EyeOff,
  User,
  Sparkles,
  HelpCircle,
  FileText,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { CounselingTicket, Appointment, SkillArticle, TicketCategory, User as UserType } from '../types';

interface StudentPortalProps {
  currentUser: UserType;
  onOpenSOS: () => void;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({ currentUser, onOpenSOS }) => {
  const [activeTab, setActiveTab] = useState<'create' | 'tickets' | 'booking' | 'skills'>('create');
  
  // States
  const [category, setCategory] = useState<TicketCategory>('academic_pressure');
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // Tickets list
  const [tickets, setTickets] = useState<CounselingTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Booking states
  const [selectedDate, setSelectedDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [selectedSlot, setSelectedSlot] = useState('09:30 - 10:30');
  const [bookingNotes, setBookingNotes] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [bookingMsg, setBookingMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Skills
  const [skills, setSkills] = useState<SkillArticle[]>([]);
  const [activeArticle, setActiveArticle] = useState<SkillArticle | null>(null);

  useEffect(() => {
    fetchTickets();
    fetchAppointments();
    fetchSkills();
  }, [currentUser]);

  const fetchTickets = async () => {
    setLoadingTickets(true);
    try {
      const res = await fetch('/api/tickets', {
        headers: { 'x-user-id': currentUser.id },
      });
      const data = await res.json();
      if (data.success) {
        setTickets(data.tickets);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTickets(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await fetch('/api/appointments', {
        headers: { 'x-user-id': currentUser.id },
      });
      const data = await res.json();
      if (data.success) {
        setAppointments(data.appointments);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSkills = async () => {
    try {
      const res = await fetch('/api/skills');
      const data = await res.json();
      if (data.success) {
        setSkills(data.articles);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmittingTicket(true);
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id,
        },
        body: JSON.stringify({
          category,
          content,
          is_anonymous: isAnonymous,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setContent('');
        fetchTickets();
        setActiveTab('tickets');
      } else {
        alert(data.message || 'Lỗi gửi tâm sự.');
      }
    } catch (err) {
      alert('Không thể kết nối máy chủ gửi tâm sự.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingMsg(null);

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id,
        },
        body: JSON.stringify({
          counselor_id: 'user-counselor-1',
          date: selectedDate,
          time_slot: selectedSlot,
          notes: bookingNotes,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setBookingMsg({ type: 'success', text: data.message });
        setBookingNotes('');
        fetchAppointments();
      } else {
        setBookingMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      setBookingMsg({ type: 'error', text: 'Lỗi kết nối đặt lịch hẹn.' });
    }
  };

  const categoryLabels: Record<TicketCategory, string> = {
    academic_pressure: '📚 Áp lực học tập & Thi cử',
    school_bullying: '🛡️ Bạo lực học đường / Tẩy chay',
    friendship: '🤝 Mối quan hệ bạn bè',
    family_conflict: '🏡 Xung đột gia đình',
    puberty_changes: '🌱 Tâm sinh lý tuổi dậy thì',
    other: '💬 Vấn đề khác',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      
      {/* Student Welcome Card */}
      <div className="bg-[#8E9775] text-white rounded-[2rem] p-6 sm:p-8 shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-block text-xs font-bold px-3 py-1 bg-white/20 rounded-full text-white">
              Không gian an toàn & Bảo mật dành riêng cho em
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Chào em, {currentUser.full_name}! (Lớp {currentUser.class_name})
            </h1>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              Dù có bất kỳ chuyện gì làm em bận tâm, mệt mỏi hay lo lắng — Ban Tư Vấn luôn ở đây lắng nghe và đồng hành cùng em. Em có thể gửi tin nhắn công khai hoặc ẩn danh hoàn toàn!
            </p>
          </div>

          <button
            onClick={onOpenSOS}
            className="px-6 py-3.5 bg-[#E28F83] hover:bg-[#C9756A] text-white font-extrabold rounded-2xl shadow-xs flex items-center gap-2 active:scale-95 transition-transform shrink-0 text-sm"
          >
            <ShieldCheck className="w-5 h-5 animate-pulse" />
            Nút Báo Cáo Khẩn Cấp (SOS)
          </button>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex border-b border-[#E5E2D5] overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('create')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'create'
              ? 'border-[#8E9775] text-[#5A5A4D]'
              : 'border-transparent text-[#8C8C7E] hover:text-[#5A5A4D]'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-[#8E9775]" />
          Gửi Tâm Sự & Tư Vấn
        </button>

        <button
          onClick={() => setActiveTab('tickets')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'tickets'
              ? 'border-[#8E9775] text-[#5A5A4D]'
              : 'border-transparent text-[#8C8C7E] hover:text-[#5A5A4D]'
          }`}
        >
          <FileText className="w-4 h-4 text-[#8E9775]" />
          Lịch Sử & Lời Khuyên ({tickets.length})
        </button>

        <button
          onClick={() => setActiveTab('booking')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'booking'
              ? 'border-[#8E9775] text-[#5A5A4D]'
              : 'border-transparent text-[#8C8C7E] hover:text-[#5A5A4D]'
          }`}
        >
          <Calendar className="w-4 h-4 text-[#8E9775]" />
          Đặt Lịch Hẹn Trực Tiếp
        </button>

        <button
          onClick={() => setActiveTab('skills')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'skills'
              ? 'border-[#8E9775] text-[#5A5A4D]'
              : 'border-transparent text-[#8C8C7E] hover:text-[#5A5A4D]'
          }`}
        >
          <BookOpen className="w-4 h-4 text-[#8E9775]" />
          Góc Kỹ Năng Sống
        </button>
      </div>

      {/* TAB 1: FORM GỬI TÂM SỰ */}
      {activeTab === 'create' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E2D5] shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-[#F0EEE4] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#5A5A4D]">Viết Chia Sẻ / Câu Hỏi Gửi Ban Tư Vấn</h2>
              <p className="text-xs text-[#8C8C7E]">Mọi tin nhắn của em đều được giữ bí mật tuyệt đối</p>
            </div>
            
            {/* Anonymous Toggle */}
            <label className="flex items-center gap-2.5 cursor-pointer bg-[#F8F7F3] hover:bg-[#F2F0E8] px-4 py-2 rounded-2xl border border-[#E5E2D5] transition-colors">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 text-[#8E9775] rounded focus:ring-[#8E9775]"
              />
              <span className="text-xs font-bold text-[#5A5A4D] flex items-center gap-1.5">
                <EyeOff className="w-4 h-4 text-amber-700" />
                Gửi Ẩn Danh (Bảo Mật Tên)
              </span>
            </label>
          </div>

          <form onSubmit={handleSubmitTicket} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[#5A5A4D] uppercase tracking-wider mb-2">
                1. Chọn Chủ Đề Em Đang Gặp Phải:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {(Object.keys(categoryLabels) as TicketCategory[]).map((catKey) => (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => setCategory(catKey)}
                    className={`p-3.5 rounded-2xl text-left border text-xs font-bold transition-all ${
                      category === catKey
                        ? 'border-[#8E9775] bg-[#F2F0E8] text-[#5A5A4D] ring-2 ring-[#8E9775]/30'
                        : 'border-[#E5E2D5] bg-[#F8F7F3] hover:bg-[#F2F0E8] text-[#4A4A40]'
                    }`}
                  >
                    {categoryLabels[catKey]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5A5A4D] uppercase tracking-wider mb-2">
                2. Nội Dung Cụ Thể Tình Huống Của Em:
              </label>
              <textarea
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Hãy viết lại điều khiến em mệt mỏi hay băn khoăn... Thầy Cô Ban tư vấn sẵn sàng chia sẻ cùng em!"
                className="w-full p-4 bg-[#F8F7F3] border border-[#E5E2D5] rounded-2xl text-sm focus:ring-2 focus:ring-[#8E9775] focus:outline-none text-[#4A4A40]"
                required
              ></textarea>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-[#8C8C7E] italic">
                {isAnonymous
                  ? '🔒 Trạng thái: Thầy cô chỉ thấy nội dung & tên lớp, không biết tên thật của em.'
                  : `👤 Trạng thái: Gửi với tên ${currentUser.full_name} (${currentUser.class_name})`}
              </span>

              <button
                type="submit"
                disabled={submittingTicket}
                className="px-6 py-3 bg-[#8E9775] hover:bg-[#778060] text-white font-bold rounded-2xl shadow-xs flex items-center gap-2 active:scale-95 transition-all text-sm"
              >
                <Send className="w-4 h-4" />
                {submittingTicket ? 'Đang gửi...' : 'Gửi Tâm Sự Ngay'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: LỊCH SỬ & PHẢN HỒI */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#5A5A4D]">Phiếu Tâm Sự Đã Gửi Của Em</h2>
          
          {loadingTickets ? (
            <p className="text-[#8C8C7E] text-sm">Đang tải câu hỏi...</p>
          ) : tickets.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-[#E5E2D5] space-y-3">
              <HelpCircle className="w-12 h-12 text-[#8C8C7E] mx-auto" />
              <p className="text-[#5A5A4D] text-sm font-medium">Em chưa gửi phiếu tâm sự nào.</p>
              <button
                onClick={() => setActiveTab('create')}
                className="px-4 py-2 bg-[#8E9775] text-white text-xs font-bold rounded-xl"
              >
                Gửi Phiếu Đầu Tiên
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map((t) => (
                <div key={t.id} className="bg-white rounded-2xl p-6 border border-[#E5E2D5] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EEE4] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-3 py-1 bg-[#F2F0E8] text-[#5A5A4D] rounded-full border border-[#E5E2D5]">
                        {categoryLabels[t.category]}
                      </span>
                      {t.is_anonymous && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-md flex items-center gap-1">
                          <EyeOff className="w-3 h-3" /> Ẩn danh
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#8C8C7E]">
                        {new Date(t.created_at).toLocaleDateString('vi-VN')}
                      </span>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          t.status === 'resolved'
                            ? 'bg-[#F2F0E8] text-[#8E9775] border border-[#E5E2D5]'
                            : t.status === 'in_progress'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-[#F8F7F3] text-[#8C8C7E] border border-[#E5E2D5]'
                        }`}
                      >
                        {t.status === 'resolved' ? 'Đã phản hồi' : t.status === 'in_progress' ? 'Đang tư vấn' : 'Đã tiếp nhận'}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#4A4A40] leading-relaxed font-medium bg-[#F8F7F3] p-4 rounded-xl border border-[#E5E2D5]">
                    "{t.content}"
                  </p>

                  {/* Counselor Response */}
                  {t.counselor_response ? (
                    <div className="bg-[#F2F0E8] border border-[#E5E2D5] rounded-2xl p-4 space-y-2">
                      <div className="flex items-center gap-2 text-[#5A5A4D] font-bold text-xs">
                        <Sparkles className="w-4 h-4 text-[#8E9775]" />
                        <span>Lời khuyên từ {t.counselor_name || 'Ban Tư Vấn'}:</span>
                      </div>
                      <p className="text-sm text-[#4A4A40] leading-relaxed italic">
                        "{t.counselor_response}"
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-[#8C8C7E] italic flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#8C8C7E]" />
                      Ban tư vấn đang lắng nghe và sẽ phản hồi sớm nhất cho em...
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ĐẶT LỊCH HẸN TRỰC TIẾP */}
      {activeTab === 'booking' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Booking Form */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E2D5] shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#5A5A4D]">Đặt Lịch Hẹn Tư Vấn Trực Tiếp</h2>
              <p className="text-xs text-[#8C8C7E]">Gặp mặt trò chuyện riêng tại Phòng Tư Vấn Học Đường</p>
            </div>

            {bookingMsg && (
              <div
                className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                  bookingMsg.type === 'success'
                    ? 'bg-[#F2F0E8] text-[#8E9775] border border-[#E5E2D5]'
                    : 'bg-[#FFF5F3] text-[#E28F83] border border-[#E28F83]/30'
                }`}
              >
                {bookingMsg.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#8E9775] shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-[#E28F83] shrink-0" />
                )}
                <span>{bookingMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#5A5A4D] uppercase mb-1">
                  Chọn Ngày Hẹn:
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full p-3 bg-[#F8F7F3] border border-[#E5E2D5] rounded-xl text-sm font-medium text-[#4A4A40]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5A5A4D] uppercase mb-1">
                  Chọn Khung Giờ Hẹn:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['08:00 - 09:00', '09:30 - 10:30', '14:00 - 15:00', '15:30 - 16:30'].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                        selectedSlot === slot
                          ? 'border-[#8E9775] bg-[#F2F0E8] text-[#5A5A4D]'
                          : 'border-[#E5E2D5] bg-[#F8F7F3] hover:bg-[#F2F0E8] text-[#4A4A40]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5A5A4D] uppercase mb-1">
                  Ghi chú mong muốn (Tùy chọn):
                </label>
                <input
                  type="text"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder="VD: Em muốn tư vấn riêng cùng Cô Thu về định hướng học tập"
                  className="w-full p-3 bg-[#F8F7F3] border border-[#E5E2D5] rounded-xl text-sm text-[#4A4A40]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#8E9775] hover:bg-[#778060] text-white font-bold rounded-2xl shadow-xs text-sm transition-transform active:scale-95"
              >
                Đăng Ký Lịch Hẹn
              </button>
            </form>
          </div>

          {/* Existing Appointments List */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E2D5] shadow-xs space-y-4">
            <h3 className="text-lg font-bold text-[#5A5A4D]">Danh Sách Lịch Hẹn Của Em</h3>
            {appointments.length === 0 ? (
              <p className="text-xs text-[#8C8C7E]">Chưa có lịch hẹn nào.</p>
            ) : (
              <div className="space-y-3">
                {appointments.map((a) => (
                  <div key={a.id} className="p-4 bg-[#F8F7F3] rounded-2xl border border-[#E5E2D5] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#8E9775] flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-[#8E9775]" /> {a.date} | {a.time_slot}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                          a.status === 'confirmed'
                            ? 'bg-[#F2F0E8] text-[#8E9775] border border-[#E5E2D5]'
                            : a.status === 'cancelled'
                            ? 'bg-[#FFF5F3] text-[#E28F83] border border-[#E28F83]/30'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {a.status === 'confirmed' ? 'Đã xác nhận' : a.status === 'cancelled' ? 'Đã hủy' : 'Chờ xác nhận'}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A4A40] font-medium">{a.notes}</p>
                    <p className="text-[11px] text-[#8C8C7E]">Chuyên viên: {a.counselor_name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: BẢNG TIN KỸ NĂNG SỐNG */}
      {activeTab === 'skills' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#5A5A4D]">Bảng Tin Kỹ Năng Sống & Cảm Xúc</h2>
              <p className="text-xs text-[#8C8C7E]">Bài viết hướng dẫn dành cho học sinh THCS</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {skills.map((s) => (
              <div
                key={s.id}
                onClick={() => setActiveArticle(s)}
                className="bg-white rounded-3xl p-6 border border-[#E5E2D5] shadow-xs hover:border-[#8E9775] cursor-pointer transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-bold px-2.5 py-1 bg-[#F2F0E8] text-[#8E9775] rounded-full border border-[#E5E2D5]">
                    {s.category}
                  </span>
                  <h3 className="text-base font-bold text-[#5A5A4D] leading-snug hover:text-[#8E9775]">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[#4A4A40] line-clamp-3 leading-relaxed">
                    {s.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#F0EEE4] flex items-center justify-between text-[11px] text-[#8C8C7E]">
                  <span>⏱️ {s.read_time}</span>
                  <span className="font-semibold text-[#8E9775] flex items-center gap-1">
                    Đọc tiếp <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Article Modal */}
          {activeArticle && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
              <div className="bg-[#FDFCF8] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-xl border border-[#E5E2D5] space-y-5 max-h-[85vh] overflow-y-auto">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold px-3 py-1 bg-[#F2F0E8] text-[#8E9775] rounded-full border border-[#E5E2D5]">
                    {activeArticle.category}
                  </span>
                  <button
                    onClick={() => setActiveArticle(null)}
                    className="p-1 rounded-lg text-[#8C8C7E] hover:text-[#5A5A4D]"
                  >
                    ✕
                  </button>
                </div>

                <h2 className="text-xl font-bold text-[#5A5A4D]">{activeArticle.title}</h2>
                <p className="text-xs text-[#8C8C7E]">Tác giả: {activeArticle.author}</p>

                <div className="text-sm text-[#4A4A40] leading-relaxed bg-[#F8F7F3] p-5 rounded-2xl border border-[#E5E2D5] font-normal space-y-3">
                  {activeArticle.content}
                </div>

                <button
                  onClick={() => setActiveArticle(null)}
                  className="w-full py-3 bg-[#8E9775] hover:bg-[#778060] text-white font-bold rounded-2xl text-xs transition-colors"
                >
                  Đóng Bài Viết
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
