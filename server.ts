import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

import { dbStore } from './src/server/db/store.js';
import { authMiddleware, requireRoles, AuthenticatedRequest } from './src/server/middleware/authMiddleware.js';
import { createTicket, getTickets, respondTicket } from './src/server/controllers/ticketController.js';
import { triggerSOS, getActiveSOS, resolveSOS } from './src/server/controllers/notificationController.js';
import { createAppointment, getAppointments, updateAppointmentStatus } from './src/server/controllers/bookingController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ------------------------------------------------------------------------------
  // 1. API ĐĂNG NHẬP VÀ LẤY THÔNG TIN NGƯỜI DÙNG (AUTH & ROLES)
  // ------------------------------------------------------------------------------
  app.post('/api/auth/login', (req, res) => {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập Mã học sinh / Mã giáo viên.' });
    }

    const user = dbStore.findUserByCode(code);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Mã không tồn tại trên hệ thống. Dùng thử: HS2026001 (Khối 6), HS2026002 (Khối 7), HS2026003 (Khối 8), HS2026004 (Khối 9), hoặc GV2026001 (Ban Tư Vấn).'
      });
    }

    return res.json({
      success: true,
      message: `Xin chào ${user.full_name} (${user.role === 'student' ? 'Học sinh' : 'Ban Tư Vấn/Giáo viên'})`,
      user,
      token: user.id
    });
  });

  app.get('/api/auth/me', authMiddleware, (req: AuthenticatedRequest, res) => {
    return res.json({ success: true, user: req.currentUser });
  });

  app.get('/api/users/all', authMiddleware, requireRoles(['teacher', 'counselor', 'admin']), (req, res) => {
    return res.json({ success: true, users: dbStore.users });
  });

  // ------------------------------------------------------------------------------
  // 2. API QUẢN LÝ PHIẾU TƯ VẤN (TICKET CONTROLLER & RLS)
  // ------------------------------------------------------------------------------
  app.get('/api/tickets', authMiddleware, getTickets);
  app.post('/api/tickets', authMiddleware, createTicket);
  app.put('/api/tickets/:ticketId/respond', authMiddleware, requireRoles(['teacher', 'counselor', 'admin']), respondTicket);

  // ------------------------------------------------------------------------------
  // 3. API ĐẶT LỊCH HẸN VÀ CHỐNG TRÙNG LỊCH (BOOKING CONTROLLER)
  // ------------------------------------------------------------------------------
  app.get('/api/appointments', authMiddleware, getAppointments);
  app.post('/api/appointments', authMiddleware, createAppointment);
  app.put('/api/appointments/:appointmentId', authMiddleware, requireRoles(['teacher', 'counselor', 'admin']), updateAppointmentStatus);

  // ------------------------------------------------------------------------------
  // 4. API BÁO CÁO KHẨN CẤP SOS (NOTIFICATION CONTROLLER)
  // ------------------------------------------------------------------------------
  app.post('/api/sos', authMiddleware, triggerSOS);
  app.get('/api/sos', authMiddleware, requireRoles(['teacher', 'counselor', 'admin']), getActiveSOS);
  app.put('/api/sos/:sosId/resolve', authMiddleware, requireRoles(['teacher', 'counselor', 'admin']), resolveSOS);

  // ------------------------------------------------------------------------------
  // 5. API BÀI VIẾT KỸ NĂNG SỐNG & DỮ LIỆU THỐNG KÊ DASHBOARD GIÁO VIÊN
  // ------------------------------------------------------------------------------
  app.get('/api/skills', (req, res) => {
    return res.json({ success: true, articles: dbStore.skills });
  });

  app.get('/api/stats/grades', authMiddleware, requireRoles(['teacher', 'counselor', 'admin']), (req, res) => {
    const grades = ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9'];
    const stats = grades.map(gradeName => {
      const gradeDigit = gradeName.replace('Khối ', '');
      const gradeTickets = dbStore.tickets.filter(t => t.student_class?.startsWith(gradeDigit));
      
      return {
        grade: gradeName,
        highCount: gradeTickets.filter(t => t.urgency_level === 'high').length,
        mediumCount: gradeTickets.filter(t => t.urgency_level === 'medium').length,
        lowCount: gradeTickets.filter(t => t.urgency_level === 'low').length,
        totalTickets: gradeTickets.length
      };
    });

    return res.json({ success: true, stats });
  });

  // API ĐỌC SQL SCHEMA CHO BƯỚC 1
  app.get('/api/schema/sql', (req, res) => {
    try {
      const sqlPath = path.join(__dirname, 'src', 'server', 'db', 'schema.sql');
      const sqlContent = fs.readFileSync(sqlPath, 'utf-8');
      return res.json({ success: true, sql: sqlContent });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Không thể đọc tệp SQL schema.' });
    }
  });

  // ------------------------------------------------------------------------------
  // 6. TÍCH HỢP VITE MIDDLEWARE CHO DEV HOẶC STATIC HOMEPAGE CHO PROD
  // ------------------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[HTTP SERVER] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
