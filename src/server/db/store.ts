import { User, CounselingTicket, Appointment, SOSNotification, SkillArticle } from '../../types.js';

/**
 * In-memory Storage Engine & Mock Database cho Hệ thống Tư vấn Tâm lý
 * Giả lập đầy đủ tính năng Supabase + RLS + Encodings
 */

export const USERS_SEED: User[] = [
  {
    id: 'user-hs-1',
    student_code: 'HS2026001',
    full_name: 'Nguyễn Văn An',
    class_name: '6A1',
    role: 'student',
    email: 'an.nguyen@thcs.edu.vn',
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'user-hs-2',
    student_code: 'HS2026002',
    full_name: 'Trần Thị Mai',
    class_name: '7B2',
    role: 'student',
    email: 'mai.tran@thcs.edu.vn',
    avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'user-hs-3',
    student_code: 'HS2026003',
    full_name: 'Lê Hoàng Minh',
    class_name: '8A3',
    role: 'student',
    email: 'minh.le@thcs.edu.vn',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'user-hs-4',
    student_code: 'HS2026004',
    full_name: 'Phạm Linh Chi',
    class_name: '9A1',
    role: 'student',
    email: 'chi.pham@thcs.edu.vn',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'user-counselor-1',
    student_code: 'GV2026001',
    full_name: 'Cô Hoàng Thị Thu',
    class_name: 'Ban Tư Vấn',
    role: 'counselor',
    email: 'thu.counselor@thcs.edu.vn',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'user-teacher-1',
    student_code: 'GV2026002',
    full_name: 'Thầy Nguyễn Đức Trí',
    class_name: 'Ban Giám Hiệu',
    role: 'teacher',
    email: 'tri.bgh@thcs.edu.vn',
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80'
  }
];

export const TICKETS_SEED: CounselingTicket[] = [
  {
    id: 't-101',
    student_id: 'user-hs-1',
    student_name: 'Nguyễn Văn An',
    student_class: '6A1',
    category: 'academic_pressure',
    content: 'Em cảm thấy vô cùng lo lắng trước đợt kiểm tra giữa kỳ toán. Mẹ em đặt kỳ vọng cao quá làm em mất ngủ 3 đêm nay.',
    urgency_level: 'medium',
    status: 'in_progress',
    is_anonymous: false,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    counselor_response: 'Chào em An, cô rất hiểu cảm giác lo lắng của em. Lớp 6 bắt đầu có nhiều môn học mới. Chiều thứ 5 em ghé phòng tư vấn cô trò mình cùng lên lại thời gian biểu học nhẹ nhàng hơn nhé!',
    counselor_name: 'Cô Hoàng Thị Thu'
  },
  {
    id: 't-102',
    student_id: 'user-hs-2',
    student_name: 'Ẩn danh (Học sinh lớp 7B2)',
    student_class: '7B2',
    category: 'school_bullying',
    content: 'Các bạn trong lớp đang thành lập nhóm chat tẩy chay em và đăng bài nói xấu em lên mạng xã hội. Em rất sợ khi đến trường.',
    urgency_level: 'high', // Mức độ Đỏ - Khẩn cấp
    status: 'pending',
    is_anonymous: true,
    created_at: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 't-103',
    student_id: 'user-hs-3',
    student_name: 'Lê Hoàng Minh',
    student_class: '8A3',
    category: 'puberty_changes',
    content: 'Em dạo này hay gắt gỏng với bố mẹ và không kiểm soát được cảm xúc lúc bực bội. Em muốn xin lời khuyên từ thầy cô.',
    urgency_level: 'low',
    status: 'resolved',
    is_anonymous: false,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    counselor_response: 'Cảm ơn Minh đã dũng cảm chia sẻ. Đột biến hormone tuổi 13-14 rất phổ biến. Cô đã hướng dẫn em bài tập hít thở 4-7-8.',
    counselor_name: 'Cô Hoàng Thị Thu'
  },
  {
    id: 't-104',
    student_id: 'user-hs-4',
    student_name: 'Phạm Linh Chi',
    student_class: '9A1',
    category: 'academic_pressure',
    content: 'Áp lực chọn trường THPT chuyên lớp 9 làm em kiệt sức. Em cần gặp chuyên viên tư vấn để có hướng đi phù hợp.',
    urgency_level: 'medium',
    status: 'in_progress',
    is_anonymous: false,
    created_at: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

export const APPOINTMENTS_SEED: Appointment[] = [
  {
    id: 'app-1',
    student_id: 'user-hs-1',
    student_name: 'Nguyễn Văn An',
    student_class: '6A1',
    counselor_id: 'user-counselor-1',
    counselor_name: 'Cô Hoàng Thị Thu',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    time_slot: '09:30 - 10:30',
    status: 'confirmed',
    notes: 'Tư vấn giảm áp lực thi cử và xây dựng thời khóa biểu cân bằng',
    is_anonymous: false,
    created_at: new Date().toISOString()
  },
  {
    id: 'app-2',
    student_id: 'user-hs-4',
    student_name: 'Phạm Linh Chi',
    student_class: '9A1',
    counselor_id: 'user-counselor-1',
    counselor_name: 'Cô Hoàng Thị Thu',
    date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    time_slot: '14:00 - 15:00',
    status: 'pending',
    notes: 'Định hướng tuyển sinh vào 10',
    is_anonymous: false,
    created_at: new Date().toISOString()
  }
];

export const SOS_SEED: SOSNotification[] = [
  {
    id: 'sos-1',
    student_id: 'user-hs-2',
    student_name: 'Trần Thị Mai',
    student_class: '7B2',
    location: 'Khu vực hành lang tầng 2 - Khối 7',
    trigger_reason: 'Phát hiện bị nhóm bạn vây ép và uy hiếp tinh thần',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    status: 'active'
  }
];

export const SKILLS_SEED: SkillArticle[] = [
  {
    id: 'skill-1',
    title: 'Bí quyết vượt qua áp lực thi cử & kiểm tra cho học sinh THCS',
    category: 'Học tập & Kỹ năng',
    summary: 'Phương pháp quản lý thời gian Pomodoro, kỹ thuật hít thở giảm giật mình lo âu và cách trao đổi cởi mở với cha mẹ.',
    content: 'Áp lực học tập là điều khó tránh khỏi khi bước vào cấp 2 với lượng kiến thức tăng vọt. Hãy ghi nhớ 3 nguyên tắc: 1) Học theo chu kỳ 25 phút nghỉ 5 phút; 2) Không thức quá 23h trước ngày kiểm tra; 3) Chuẩn bị tâm lý bằng hít thở sâu 4-7-8.',
    author: 'Ban Tư Vấn Tâm Lý THCS',
    read_time: '4 phút',
    tags: ['Thi cử', 'Xả Stress', 'Phương pháp học'],
    created_at: new Date().toISOString()
  },
  {
    id: 'skill-2',
    title: 'Nhận diện và chủ động ứng phó với bạo lực học đường & bạo lực mạng',
    category: 'An toàn học đường',
    summary: 'Các dấu hiệu bị cô lập, bạo lực mạng (Cyberbullying) và 4 bước xử lý an toàn giúp bảo vệ bản thân.',
    content: 'Khi gặp tình trạng tẩy chay hoặc bị xúc phạm trên mạng xã hội: 1) Lưu lại bằng chứng (chụp màn hình); 2) Không tranh cãi tiêu cực; 3) Chặn tài khoản độc hại; 4) Nhấn ngay nút SOS hoặc báo tin ẩn danh cho Ban tư vấn trường.',
    author: 'Cô Hoàng Thị Thu - Chuyên viên Tâm lý',
    read_time: '5 phút',
    tags: ['Bạo lực mạng', 'Bảo vệ bản thân', 'Nút SOS'],
    created_at: new Date().toISOString()
  },
  {
    id: 'skill-3',
    title: 'Thấu hiểu sự thay đổi tâm sinh lý tuổi dậy thì (11 - 15 tuổi)',
    category: 'Tâm sinh lý tuổi teen',
    summary: 'Giải mã những đợt bùng nổ cảm xúc, muốn tự lập nhưng vẫn cần gia đình và cách giữ sự bình tĩnh.',
    content: 'Ở độ tuổi THCS, não bộ trải qua đợt tái cấu trúc mạnh mẽ. Sự nhạy cảm hay tức giận bộc phát là điều hoàn toàn bình thường. Hãy học cách lắng nghe cảm xúc của chính mình thay vì dồn nén.',
    author: 'Thầy Nguyễn Đức Trí - Trưởng Ban Tư Vấn',
    read_time: '3 phút',
    tags: ['Dậy thì', 'Cảm xúc', 'Gia đình'],
    created_at: new Date().toISOString()
  }
];

// Memory Store State Manager
class DataStore {
  users: User[] = [...USERS_SEED];
  tickets: CounselingTicket[] = [...TICKETS_SEED];
  appointments: Appointment[] = [...APPOINTMENTS_SEED];
  sosAlerts: SOSNotification[] = [...SOS_SEED];
  skills: SkillArticle[] = [...SKILLS_SEED];

  // Helper: Find User
  findUserByCode(code: string) {
    return this.users.find(u => u.student_code?.toLowerCase() === code.toLowerCase() || u.id === code);
  }

  // Filter Tickets with simulated RLS
  getTicketsForUser(user: User) {
    if (user.role === 'teacher' || user.role === 'counselor' || user.role === 'admin') {
      return this.tickets; // Teachers see all
    }
    // Students only see their own tickets
    return this.tickets.filter(t => t.student_id === user.id);
  }

  // Filter Appointments with simulated RLS
  getAppointmentsForUser(user: User) {
    if (user.role === 'teacher' || user.role === 'counselor' || user.role === 'admin') {
      return this.appointments;
    }
    return this.appointments.filter(a => a.student_id === user.id);
  }

  // Check appointment booking collision
  checkAppointmentCollision(counselor_id: string, date: string, time_slot: string) {
    return this.appointments.some(
      a => a.counselor_id === counselor_id && a.date === date && a.time_slot === time_slot && a.status !== 'cancelled'
    );
  }
}

export const dbStore = new DataStore();
