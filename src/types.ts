/**
 * Dữ liệu TypeScript dùng chung cho Hệ thống Tư vấn Tâm lý Học đường THCS
 */

export type UserRole = 'student' | 'teacher' | 'counselor' | 'admin';

export interface User {
  id: string;
  student_code?: string;
  full_name: string;
  class_name: string; // VD: "6A1", "7B2", "8A3", "9A1"
  role: UserRole;
  email?: string;
  avatar_url?: string;
}

export type TicketCategory =
  | 'academic_pressure'  // Áp lực học tập & thi cử
  | 'school_bullying'   // Bạo lực học đường / Tẩy chay
  | 'friendship'        // Mối quan hệ bạn bè
  | 'family_conflict'   // Xung đột gia đình
  | 'puberty_changes'   // Tâm sinh lý tuổi dậy thì
  | 'other';            // Vấn đề khác

export type UrgencyLevel = 'high' | 'medium' | 'low'; // Đỏ (Khẩn cấp), Vàng (Trung bình), Xanh (Nhẹ)

export type TicketStatus = 'pending' | 'in_progress' | 'resolved';

export interface CounselingTicket {
  id: string;
  student_id: string;
  student_name?: string;
  student_class?: string;
  category: TicketCategory;
  content: string;
  urgency_level: UrgencyLevel;
  status: TicketStatus;
  is_anonymous: boolean;
  created_at: string;
  counselor_response?: string;
  draft_response?: string;
  counselor_name?: string;
  updated_at?: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  student_id: string;
  student_name?: string;
  student_class?: string;
  counselor_id: string;
  counselor_name?: string;
  date: string; // Format: YYYY-MM-DD
  time_slot: string; // VD: "08:00 - 09:00", "09:30 - 10:30", "14:00 - 15:00"
  status: AppointmentStatus;
  notes?: string;
  is_anonymous?: boolean;
  created_at: string;
}

export interface SOSNotification {
  id: string;
  student_id: string;
  student_name?: string;
  student_class?: string;
  location?: string;
  trigger_reason: string;
  timestamp: string;
  status: 'active' | 'handled';
  handled_by?: string;
  handled_at?: string;
  notes?: string;
}

export interface SkillArticle {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  author: string;
  read_time: string;
  tags: string[];
  created_at: string;
}

export interface GradeStat {
  grade: string; // "Khối 6", "Khối 7", "Khối 8", "Khối 9"
  highCount: number;
  mediumCount: number;
  lowCount: number;
  totalTickets: number;
}
