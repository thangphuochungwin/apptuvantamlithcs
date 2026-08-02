import React, { useEffect, useState } from 'react';
import { Database, ShieldCheck, CheckCircle2, Copy, Check, Lock, Layers, Server } from 'lucide-react';

export const Step1DatabaseViewer: React.FC = () => {
  const [sqlCode, setSqlCode] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/schema/sql')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setSqlCode(data.sql);
        }
      })
      .catch((err) => console.error('Failed to load SQL', err))
      .finally(() => setLoading(false));
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(sqlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      
      {/* Step Header */}
      <div className="bg-[#8E9775] text-white rounded-[2rem] p-8 shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 text-white rounded-full text-xs font-bold uppercase tracking-wider">
              <Database className="w-3.5 h-3.5" /> Bước 1: Khởi tạo Cơ sở dữ liệu Supabase & RLS
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Cấu Trúc Bảng Dữ Liệu & Chính Sách Bảo Mật RLS
            </h1>
            <p className="text-sm text-white/90 leading-relaxed">
              Toàn bộ các câu lệnh SQL DDL sẵn sàng chạy trực tiếp trên Supabase Query Editor. Thiết lập Row Level Security (RLS) bảo vệ quyền riêng tư học sinh ở cấp độ dòng dữ liệu database.
            </p>
          </div>

          <button
            onClick={handleCopy}
            className="px-5 py-3 bg-white text-[#5A5A4D] hover:bg-[#F2F0E8] font-bold rounded-2xl flex items-center gap-2 shadow-xs transition-all active:scale-95 text-sm shrink-0"
          >
            {copied ? <Check className="w-4 h-4 text-[#8E9775]" /> : <Copy className="w-4 h-4 text-[#8E9775]" />}
            {copied ? 'Đã Sao Chép SQL!' : 'Sao Chép Mã SQL Supabase'}
          </button>
        </div>
      </div>

      {/* RLS Policy Explanation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white p-6 rounded-3xl border border-[#E5E2D5] shadow-xs space-y-3">
          <div className="w-10 h-10 bg-[#F2F0E8] text-[#8E9775] rounded-2xl flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#5A5A4D]">1. Bảo Mật Học Sinh (Student RLS)</h3>
          <p className="text-xs text-[#4A4A40] leading-relaxed">
            Học sinh đăng nhập chỉ được phép xem và cập nhật <strong>đúng các tệp phiếu tư vấn và lịch hẹn của chính mình</strong> thông qua kiểm tra <code className="text-[#8E9775] bg-[#F2F0E8] px-1.5 py-0.5 rounded font-mono">student_id = auth.uid()</code>.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-[#E5E2D5] shadow-xs space-y-3">
          <div className="w-10 h-10 bg-[#F2F0E8] text-[#8E9775] rounded-2xl flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#5A5A4D]">2. Quyền Ban Tư Vấn (Counselor RLS)</h3>
          <p className="text-xs text-[#4A4A40] leading-relaxed">
            Chuyên viên tư vấn và Ban giám hiệu có quyền truy cập tổng quan để phân loại mức độ khẩn cấp (Đỏ/Vàng/Xanh), gửi phản hồi tư vấn và quản lý lịch hẹn.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-[#E5E2D5] shadow-xs space-y-3">
          <div className="w-10 h-10 bg-[#FFF5F3] text-[#E28F83] rounded-2xl flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#5A5A4D]">3. Chống Trùng Lịch (Constraint)</h3>
          <p className="text-xs text-[#4A4A40] leading-relaxed">
            Ràng buộc duy nhất <code className="text-[#E28F83] bg-[#FFF5F3] px-1.5 py-0.5 rounded font-mono">UNIQUE(counselor_id, appointment_date, time_slot)</code> đảm bảo không bao giờ trùng lặp lịch tư vấn.
          </p>
        </div>

      </div>

      {/* SQL Editor Block */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden">
        <div className="bg-slate-900 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-3 text-xs font-mono text-slate-400">supabase_schema_rls.sql</span>
          </div>
          <span className="text-xs font-semibold text-teal-400 bg-teal-950/60 border border-teal-800 px-2.5 py-1 rounded-md">
            SQL Standard DDL
          </span>
        </div>

        <div className="p-6 overflow-x-auto max-h-[500px]">
          {loading ? (
            <p className="text-slate-400 text-sm font-mono animate-pulse">Đang tải mã lệnh SQL...</p>
          ) : (
            <pre className="text-xs font-mono text-emerald-400 leading-relaxed whitespace-pre font-normal">
              {sqlCode}
            </pre>
          )}
        </div>
      </div>

    </div>
  );
};
