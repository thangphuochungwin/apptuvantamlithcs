-- ==============================================================================
-- BƯỚC 1: KHỞI TẠO CƠ SỞ DỮ LIỆU VÀ THIẾT LẬP ROW LEVEL SECURITY (RLS) TRÊN SUPABASE
-- Hệ thống Tư vấn Tâm lý Học đường THCS (Bảo mật & Phân quyền chuẩn)
-- ==============================================================================

-- 1. BẬT EXTENSION UUID (Dùng để sinh khóa chính duy nhất)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 2. BẢNG USERS (Quản lý thông tin học sinh, giáo viên, ban tư vấn)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_code VARCHAR(20) UNIQUE, -- Mã học sinh (VD: HS2026001)
    full_name VARCHAR(100) NOT NULL, -- Họ và tên
    class_name VARCHAR(20) NOT NULL, -- Lớp học (VD: 6A1, 7B2, 8A3, 9A1)
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'teacher', 'counselor', 'admin')),
    email VARCHAR(100),
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bật tính năng Row Level Security (RLS) cho bảng Users
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policy Users 1: Học sinh chỉ xem được hồ sơ cá nhân của chính mình
CREATE POLICY "Users_Student_Select_Own"
ON public.users
FOR SELECT
USING (
    auth.uid() = user_id 
    OR 
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE user_id = auth.uid() AND role IN ('teacher', 'counselor', 'admin')
    )
);

-- Policy Users 2: Cho phép người dùng tự cập nhật thông tin cá nhân
CREATE POLICY "Users_Update_Self"
ON public.users
FOR UPDATE
USING (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 3. BẢNG COUNSELING_TICKETS (Lưu trữ phiếu tư vấn tâm sự của học sinh)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.counseling_tickets (
    ticket_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL CHECK (category IN (
        'academic_pressure',  -- Áp lực học tập
        'school_bullying',   -- Bạo lực học đường
        'friendship',        -- Mối quan hệ bạn bè
        'family_conflict',   -- Xung đột gia đình
        'puberty_changes',   -- Thay đổi tâm sinh lý
        'other'              -- Khác
    )),
    content TEXT NOT NULL, -- Nội dung chia sẻ (được mã hóa ở lớp Controller trước khi lưu)
    urgency_level VARCHAR(10) NOT NULL CHECK (urgency_level IN ('high', 'medium', 'low')), -- Mức độ khẩn cấp: Red/Yellow/Green
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved')),
    is_anonymous BOOLEAN DEFAULT FALSE, -- Gửi ẩn danh hay không
    counselor_response TEXT, -- Phản hồi từ Ban tư vấn
    counselor_id UUID REFERENCES public.users(user_id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bật tính năng Row Level Security (RLS) cho bảng Counseling_Tickets
ALTER TABLE public.counseling_tickets ENABLE ROW LEVEL SECURITY;

-- Policy Ticket 1: HỌC SINH CHỈ XEM ĐƯỢC PHIẾU CỦA CHÍNH MÌNH (Đảm bảo tuyệt đối quyền riêng tư)
CREATE POLICY "Tickets_Student_Select_Own"
ON public.counseling_tickets
FOR SELECT
USING (
    student_id = auth.uid()
    OR
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE user_id = auth.uid() AND role IN ('teacher', 'counselor', 'admin')
    )
);

-- Policy Ticket 2: Học sinh được phép gửi phiếu tư vấn cho chính mình
CREATE POLICY "Tickets_Student_Insert_Own"
ON public.counseling_tickets
FOR INSERT
WITH CHECK (
    student_id = auth.uid()
);

-- Policy Ticket 3: Ban tư vấn / Giáo viên được phép cập nhật phiếu (Thêm phản hồi, đổi trạng thái)
CREATE POLICY "Tickets_Counselor_Update"
ON public.counseling_tickets
FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE user_id = auth.uid() AND role IN ('teacher', 'counselor', 'admin')
    )
);

-- ------------------------------------------------------------------------------
-- 4. BẢNG APPOINTMENTS (Lịch hẹn tư vấn riêng giữa Học sinh và Ban tư vấn)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.appointments (
    appointment_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    counselor_id UUID REFERENCES public.users(user_id),
    appointment_date DATE NOT NULL,
    time_slot VARCHAR(30) NOT NULL, -- Khung giờ (VD: "08:00 - 09:00", "14:00 - 15:00")
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    -- Đảm bảo chống trùng lặp lịch hẹn cho cùng 1 chuyên viên tư vấn tại 1 khung giờ
    CONSTRAINT unique_counselor_time_slot UNIQUE (counselor_id, appointment_date, time_slot)
);

-- Bật tính năng Row Level Security (RLS) cho bảng Appointments
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Policy Appointment 1: Học sinh xem lịch hẹn của mình, Giáo viên/Tư vấn viên xem lịch hẹn liên quan
CREATE POLICY "Appointments_Select_Policy"
ON public.appointments
FOR SELECT
USING (
    student_id = auth.uid() 
    OR counselor_id = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.users 
        WHERE user_id = auth.uid() AND role IN ('teacher', 'counselor', 'admin')
    )
);

-- Policy Appointment 2: Học sinh đăng ký lịch hẹn
CREATE POLICY "Appointments_Student_Insert"
ON public.appointments
FOR INSERT
WITH CHECK (
    student_id = auth.uid()
);

-- Policy Appointment 3: Giáo viên / Chuyên viên cập nhật trạng thái lịch hẹn
CREATE POLICY "Appointments_Counselor_Update"
ON public.appointments
FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE user_id = auth.uid() AND role IN ('teacher', 'counselor', 'admin')
    )
);

-- ------------------------------------------------------------------------------
-- 5. BẢNG SOS_NOTIFICATIONS (Cảnh báo khẩn cấp từ Học sinh gửi Ban tư vấn / BGH)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sos_notifications (
    sos_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    location VARCHAR(100), -- Vị trí trong trường (VD: "Phòng học 7A2", "Khuôn viên sân trường")
    trigger_reason TEXT NOT NULL, -- Lý do kích hoạt SOS
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'handled')),
    handled_by UUID REFERENCES public.users(user_id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    handled_at TIMESTAMPTZ
);

ALTER TABLE public.sos_notifications ENABLE ROW LEVEL SECURITY;

-- Policy SOS 1: Học sinh có thể phát tín hiệu SOS
CREATE POLICY "SOS_Student_Insert"
ON public.sos_notifications
FOR INSERT
WITH CHECK (student_id = auth.uid());

-- Policy SOS 2: Chỉ Ban tư vấn / Giáo viên / BGH được xem và xử lý các tín hiệu SOS
CREATE POLICY "SOS_Counselor_Manage"
ON public.sos_notifications
FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE user_id = auth.uid() AND role IN ('teacher', 'counselor', 'admin')
    )
);

-- ------------------------------------------------------------------------------
-- 6. BẢNG SKILLS_ARTICLES (Bảng tin bài viết kỹ năng sống & tâm lý lứa tuổi)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills_articles (
    article_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    author VARCHAR(100) DEFAULT 'Ban Tư Vấn Tâm Lý',
    read_time VARCHAR(20) DEFAULT '3 phút',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.skills_articles ENABLE ROW LEVEL SECURITY;

-- Tất cả học sinh và giáo viên đều có thể đọc bài viết kỹ năng sống
CREATE POLICY "Skills_Public_Read"
ON public.skills_articles
FOR SELECT
USING (true);
