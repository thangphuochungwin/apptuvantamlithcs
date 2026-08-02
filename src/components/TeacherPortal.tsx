import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Inbox,
  Calendar,
  BarChart3,
  CheckCircle2,
  Clock,
  AlertTriangle,
  EyeOff,
  Send,
  UserCheck,
  Check,
  X,
  Filter,
} from 'lucide-react';
import { CounselingTicket, Appointment, SOSNotification, GradeStat, User as UserType } from '../types';

interface TeacherPortalProps {
  currentUser: UserType;
}

export const TeacherPortal: React.FC<TeacherPortalProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'inbox' | 'sos' | 'appointments'>('inbox');
  
  // Data
  const [tickets, setTickets] = useState<CounselingTicket[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SOSNotification[]>([]);
  const [gradeStats, setGradeStats] = useState<GradeStat[]>([]);
  
  // Filters & Modals
  const [selectedUrgencyFilter, setSelectedUrgencyFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [activeTicketForReply, setActiveTicketForReply] = useState<CounselingTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, [currentUser]);

  const fetchAllData = async () => {
    try {
      const headers = { 'x-user-id': currentUser.id };

      // Get tickets
      const resT = await fetch('/api/tickets', { headers });
      const dataT = await resT.json();
      if (dataT.success) setTickets(dataT.tickets);

      // Get appointments
      const resA = await fetch('/api/appointments', { headers });
      const dataA = await resA.json();
      if (dataA.success) setAppointments(dataA.appointments);

      // Get SOS alerts
      const resS = await fetch('/api/sos', { headers });
      const dataS = await resS.json();
      if (dataS.success) setSosAlerts(dataS.alerts);

      // Get Grade Stats
      const resG = await fetch('/api/stats/grades', { headers });
      const dataG = await resG.json();
      if (dataG.success) setGradeStats(dataG.stats);

    } catch (err) {
      console.error(err);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicketForReply || !replyText.trim()) return;

    setSubmittingReply(true);
    try {
      const res = await fetch(`/api/tickets/${activeTicketForReply.id}/respond`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id,
        },
        body: JSON.stringify({
          response_text: replyText,
          status: 'resolved',
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setActiveTicketForReply(null);
        setReplyText('');
        fetchAllData();
      } else {
        alert(data.message || 'Lỗi gửi phản hồi.');
      }
    } catch (err) {
      alert('Không thể kết nối máy chủ gửi phản hồi.');
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleResolveSOS = async (sosId: string) => {
    try {
      const res = await fetch(`/api/sos/${sosId}/resolve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id,
        },
        body: JSON.stringify({
          notes: 'Ban Tư Vấn & BGH đã có mặt xử lý trực tiếp.',
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert(data.message);
        fetchAllData();
      }
    } catch (err) {
      alert('Lỗi khi cập nhật SOS.');
    }
  };

  const handleUpdateAppt = async (apptId: string, status: string) => {
    try {
      const res = await fetch(`/api/appointments/${apptId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id,
        },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();
      if (data.success) {
        fetchAllData();
      }
    } catch (err) {
      alert('Lỗi cập nhật trạng thái lịch hẹn.');
    }
  };

  // Filtered tickets
  const filteredTickets = tickets.filter((t) => {
    if (selectedUrgencyFilter === 'all') return true;
    return t.urgency_level === selectedUrgencyFilter;
  });

  const activeSOSCount = sosAlerts.filter((s) => s.status === 'active').length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#8E9775] text-white rounded-[2rem] p-6 sm:p-8 shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-block text-xs font-bold px-3 py-1 bg-white/20 rounded-full text-white">
              Dashboard Ban Tư Vấn & Ban Giám Hiệu
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {currentUser.full_name} ({currentUser.class_name})
            </h1>
            <p className="text-xs sm:text-sm text-white/90">
              Hệ thống giám sát chỉ số sức khỏe tâm thần, tiếp nhận phiếu tư vấn gắn nhãn màu và điều phối lịch hẹn.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3">
            <div className="bg-white/10 border border-white/20 px-4 py-3 rounded-2xl text-center">
              <span className="block text-2xl font-black text-[#E28F83]">{activeSOSCount}</span>
              <span className="text-[10px] font-bold text-white/80 uppercase">Cảnh Báo SOS</span>
            </div>

            <div className="bg-white/10 border border-white/20 px-4 py-3 rounded-2xl text-center">
              <span className="block text-2xl font-black text-amber-200">
                {tickets.filter((t) => t.urgency_level === 'high').length}
              </span>
              <span className="text-[10px] font-bold text-white/80 uppercase">Mức Đỏ (Khẩn)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E5E2D5] overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('inbox')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'inbox'
              ? 'border-[#8E9775] text-[#5A5A4D]'
              : 'border-transparent text-[#8C8C7E] hover:text-[#5A5A4D]'
          }`}
        >
          <Inbox className="w-4 h-4 text-[#8E9775]" />
          Hộp Thư Tiếp Nhận ({tickets.length})
        </button>

        <button
          onClick={() => setActiveTab('stats')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'stats'
              ? 'border-[#8E9775] text-[#5A5A4D]'
              : 'border-transparent text-[#8C8C7E] hover:text-[#5A5A4D]'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-[#8E9775]" />
          Thống Kê Khối Lớp
        </button>

        <button
          onClick={() => setActiveTab('sos')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'sos'
              ? 'border-[#E28F83] text-[#E28F83]'
              : 'border-transparent text-[#8C8C7E] hover:text-[#5A5A4D]'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-[#E28F83]" />
          Nhật Ký SOS ({activeSOSCount})
        </button>

        <button
          onClick={() => setActiveTab('appointments')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'appointments'
              ? 'border-[#8E9775] text-[#5A5A4D]'
              : 'border-transparent text-[#8C8C7E] hover:text-[#5A5A4D]'
          }`}
        >
          <Calendar className="w-4 h-4 text-[#8E9775]" />
          Quản Lý Lịch Hẹn ({appointments.length})
        </button>
      </div>

      {/* TAB 1: HỘP THƯ TÍCH HỢP NHÃN MÀU (RED / YELLOW / GREEN) */}
      {activeTab === 'inbox' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#E5E2D5] shadow-xs">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#8C8C7E]" />
              <span className="text-xs font-bold text-[#5A5A4D]">Lọc Mức Độ Nghiêm Trọng:</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedUrgencyFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedUrgencyFilter === 'all'
                    ? 'bg-[#5A5A4D] text-white'
                    : 'bg-[#F2F0E8] text-[#5A5A4D] hover:bg-[#E9E6D9]'
                }`}
              >
                Tất cả ({tickets.length})
              </button>

              <button
                onClick={() => setSelectedUrgencyFilter('high')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  selectedUrgencyFilter === 'high'
                    ? 'bg-[#E28F83] text-white shadow-xs'
                    : 'bg-[#FFF5F3] text-[#E28F83] hover:bg-[#FFEAE6] border border-[#E28F83]/30'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-[#E28F83] animate-pulse" />
                Mức Đỏ - Khẩn Cấp ({tickets.filter((t) => t.urgency_level === 'high').length})
              </button>

              <button
                onClick={() => setSelectedUrgencyFilter('medium')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  selectedUrgencyFilter === 'medium'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                Mức Vàng - Trung Bình ({tickets.filter((t) => t.urgency_level === 'medium').length})
              </button>

              <button
                onClick={() => setSelectedUrgencyFilter('low')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  selectedUrgencyFilter === 'low'
                    ? 'bg-[#8E9775] text-white'
                    : 'bg-[#F2F0E8] text-[#8E9775] hover:bg-[#E9E6D9] border border-[#E5E2D5]'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-[#8E9775]" />
                Mức Xanh - Nhẹ ({tickets.filter((t) => t.urgency_level === 'low').length})
              </button>
            </div>
          </div>

          {/* Ticket Cards Grid */}
          <div className="space-y-4">
            {filteredTickets.map((t) => (
              <div
                key={t.id}
                className={`bg-white rounded-3xl p-6 border shadow-xs transition-all space-y-4 ${
                  t.urgency_level === 'high'
                    ? 'border-[#E28F83] ring-1 ring-[#E28F83]/30 bg-[#FFF5F3]/30'
                    : t.urgency_level === 'medium'
                    ? 'border-amber-200'
                    : 'border-[#E5E2D5]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EEE4] pb-3">
                  <div className="flex items-center gap-2">
                    {t.urgency_level === 'high' && (
                      <span className="px-3 py-1 bg-[#E28F83] text-white font-bold text-xs rounded-full flex items-center gap-1 animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5" /> MỨC ĐỎ - KHẨN CẤP
                      </span>
                    )}
                    {t.urgency_level === 'medium' && (
                      <span className="px-3 py-1 bg-amber-100 text-amber-900 font-bold text-xs rounded-full">
                        MỨC VÀNG - CẦN LƯU Ý
                      </span>
                    )}
                    {t.urgency_level === 'low' && (
                      <span className="px-3 py-1 bg-[#F2F0E8] text-[#8E9775] border border-[#E5E2D5] font-bold text-xs rounded-full">
                        MỨC XANH - THẮC MẮC
                      </span>
                    )}

                    {t.is_anonymous && (
                      <span className="text-xs font-semibold text-[#5A5A4D] bg-[#F2F0E8] px-2.5 py-0.5 rounded-md border border-[#E5E2D5] flex items-center gap-1">
                        <EyeOff className="w-3.5 h-3.5 text-[#8C8C7E]" /> Gửi Ẩn Danh
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-bold text-[#5A5A4D]">{t.student_name}</p>
                    <p className="text-[11px] text-[#8C8C7E]">{new Date(t.created_at).toLocaleString('vi-VN')}</p>
                  </div>
                </div>

                <div className="bg-[#F8F7F3] p-4 rounded-2xl border border-[#E5E2D5] space-y-1">
                  <p className="text-xs font-bold text-[#8C8C7E] uppercase">Nội dung học sinh chia sẻ:</p>
                  <p className="text-sm text-[#4A4A40] leading-relaxed font-medium">"{t.content}"</p>
                </div>

                {t.counselor_response ? (
                  <div className="bg-[#F2F0E8] border border-[#E5E2D5] p-4 rounded-2xl space-y-1">
                    <p className="text-xs font-bold text-[#8E9775]">
                      Phản hồi từ {t.counselor_name || 'Ban Tư Vấn'}:
                    </p>
                    <p className="text-sm text-[#4A4A40] italic">"{t.counselor_response}"</p>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <button
                      onClick={() => {
                        setActiveTicketForReply(t);
                        setReplyText(t.draft_response || '');
                      }}
                      className="px-5 py-2.5 bg-[#8E9775] hover:bg-[#778060] text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" /> Phản Hồi Cho Học Sinh
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Reply Modal */}
          {activeTicketForReply && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
              <div className="bg-[#FDFCF8] rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-xl space-y-5 border border-[#E5E2D5]">
                <div className="flex items-center justify-between border-b border-[#E5E2D5] pb-3">
                  <h3 className="text-lg font-bold text-[#5A5A4D]">Phản Hồi Phiếu Tư Vấn</h3>
                  <button onClick={() => setActiveTicketForReply(null)} className="text-[#8C8C7E] hover:text-[#5A5A4D]">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-[#F2F0E8] p-4 rounded-2xl text-xs text-[#5A5A4D] space-y-1 border border-[#E5E2D5]">
                  <p className="font-bold">Gửi tới: {activeTicketForReply.student_name}</p>
                  <p className="italic">"{activeTicketForReply.content}"</p>
                </div>

                <form onSubmit={handleSendReply} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#5A5A4D] uppercase mb-1">
                      Nội dung tư vấn & Hướng dẫn hỗ trợ:
                    </label>
                    <textarea
                      rows={5}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Nhập lời khuyên thân thiện, đồng cảm và hướng dẫn học sinh..."
                      className="w-full p-3.5 bg-white border border-[#E5E2D5] rounded-2xl text-sm focus:ring-2 focus:ring-[#8E9775] focus:outline-none text-[#4A4A40]"
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReply}
                    className="w-full py-3.5 bg-[#8E9775] hover:bg-[#778060] text-white font-bold rounded-2xl text-sm shadow-xs transition-colors"
                  >
                    {submittingReply ? 'Đang gửi...' : 'Gửi Phản Hồi Ngay'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: THỐNG KÊ MỨC ĐỘ THEO KHỐI LỚP (6, 7, 8, 9) */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-[#5A5A4D]">Thống Kê Mức Độ Cảnh Báo Theo Khối Lớp</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {gradeStats.map((stat) => (
              <div key={stat.grade} className="bg-white p-6 rounded-3xl border border-[#E5E2D5] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#F0EEE4] pb-3">
                  <h3 className="text-lg font-bold text-[#5A5A4D]">{stat.grade}</h3>
                  <span className="text-xs font-bold text-[#8C8C7E] bg-[#F2F0E8] px-2.5 py-1 rounded-full">
                    Tổng: {stat.totalTickets} phiếu
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-[#E28F83]">Mức Đỏ (Khẩn cấp):</span>
                      <span className="text-[#E28F83]">{stat.highCount}</span>
                    </div>
                    <div className="w-full bg-[#F2F0E8] h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#E28F83] h-full rounded-full transition-all"
                        style={{ width: `${stat.totalTickets ? (stat.highCount / stat.totalTickets) * 100 : 0}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-amber-700">Mức Vàng (Trung bình):</span>
                      <span className="text-amber-700">{stat.mediumCount}</span>
                    </div>
                    <div className="w-full bg-[#F2F0E8] h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-500 h-full rounded-full transition-all"
                        style={{ width: `${stat.totalTickets ? (stat.mediumCount / stat.totalTickets) * 100 : 0}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-[#8E9775]">Mức Xanh (Nhẹ):</span>
                      <span className="text-[#8E9775]">{stat.lowCount}</span>
                    </div>
                    <div className="w-full bg-[#F2F0E8] h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#8E9775] h-full rounded-full transition-all"
                        style={{ width: `${stat.totalTickets ? (stat.lowCount / stat.totalTickets) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: NHẬT KÝ SOS KHẨN CẤP */}
      {activeTab === 'sos' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#5A5A4D]">Danh Sách Tín Hiệu SOS Phát Đi</h2>

          {sosAlerts.length === 0 ? (
            <p className="text-xs text-[#8C8C7E]">Chưa có tín hiệu SOS nào.</p>
          ) : (
            <div className="space-y-4">
              {sosAlerts.map((s) => (
                <div
                  key={s.id}
                  className={`p-6 rounded-3xl border shadow-xs space-y-3 ${
                    s.status === 'active' ? 'bg-[#FFF5F3] border-[#E28F83] ring-1 ring-[#E28F83]/30' : 'bg-white border-[#E5E2D5]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className={`w-5 h-5 ${s.status === 'active' ? 'text-[#E28F83] animate-bounce' : 'text-[#8C8C7E]'}`} />
                      <span className="text-base font-bold text-[#5A5A4D]">
                        {s.student_name} (Lớp {s.student_class})
                      </span>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        s.status === 'active' ? 'bg-[#E28F83] text-white' : 'bg-[#F2F0E8] text-[#8E9775] border border-[#E5E2D5]'
                      }`}
                    >
                      {s.status === 'active' ? 'ĐANG CẦN CAN THIỆP GẤP' : 'Đã xử lý'}
                    </span>
                  </div>

                  <p className="text-xs text-[#5A5A4D] font-semibold">📍 Vị trí: {s.location}</p>
                  <p className="text-sm text-[#4A4A40] font-medium">"{s.trigger_reason}"</p>

                  {s.status === 'active' && (
                    <button
                      onClick={() => handleResolveSOS(s.id)}
                      className="px-5 py-2.5 bg-[#E28F83] hover:bg-[#C9756A] text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Xác Nhận Đã Có Mặt Xử Lý
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: QUẢN LÝ LỊCH HẸN */}
      {activeTab === 'appointments' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#5A5A4D]">Danh Sách Lịch Hẹn Đã Đăng Ký</h2>

          <div className="space-y-3">
            {appointments.map((a) => (
              <div key={a.id} className="bg-white p-5 rounded-2xl border border-[#E5E2D5] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#5A5A4D]">{a.student_name}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 bg-[#F2F0E8] text-[#5A5A4D] rounded border border-[#E5E2D5]">
                      Lớp {a.student_class}
                    </span>
                  </div>
                  <p className="text-xs text-[#8E9775] font-bold">
                    📅 {a.date} | 🕒 {a.time_slot}
                  </p>
                  <p className="text-xs text-[#8C8C7E]">Ghi chú: {a.notes}</p>
                </div>

                <div className="flex items-center gap-2">
                  {a.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleUpdateAppt(a.id, 'confirmed')}
                        className="px-3 py-1.5 bg-[#8E9775] text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs"
                      >
                        <Check className="w-3.5 h-3.5" /> Duyệt Lịch
                      </button>
                      <button
                        onClick={() => handleUpdateAppt(a.id, 'cancelled')}
                        className="px-3 py-1.5 bg-[#FFF5F3] text-[#E28F83] border border-[#E28F83]/30 rounded-xl text-xs font-bold"
                      >
                        Từ Chối
                      </button>
                    </>
                  )}
                  {a.status === 'confirmed' && (
                    <span className="px-3 py-1 bg-[#F2F0E8] text-[#8E9775] border border-[#E5E2D5] text-xs font-bold rounded-full">
                      Đã Xác Nhận
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
