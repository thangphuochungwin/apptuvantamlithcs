import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { dbStore } from '../db/store.js';
import { Appointment } from '../../types.js';

/**
 * LỚP 3: CONTROLLER - BOOKING CONTROLLER
 * Đối chiếu, xử lý logic chống trùng lặp lịch hẹn cho Chuyên viên tư vấn
 */

export const createAppointment = (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.currentUser!;
    const { counselor_id, date, time_slot, notes, is_anonymous } = req.body;

    if (!date || !time_slot) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ngày và khung giờ hẹn.' });
    }

    const assignedCounselorId = counselor_id || 'user-counselor-1';
    const counselorUser = dbStore.users.find(u => u.id === assignedCounselorId);

    // LOGIC CHỐNG TRÙNG LẶP (ANTI-COLLISION): Kiểm tra xem Chuyên viên này đã có lịch ở ngày & giờ đó chưa
    const isCollided = dbStore.checkAppointmentCollision(assignedCounselorId, date, time_slot);

    if (isCollided) {
      return res.status(409).json({
        success: false,
        message: `Khung giờ '${time_slot}' ngày ${date} của chuyên viên ${counselorUser?.full_name || ''} đã có lịch hẹn khác. Vui lòng chọn khung giờ khác.`
      });
    }

    const newAppointment: Appointment = {
      id: `app-${Date.now()}`,
      student_id: user.id,
      student_name: is_anonymous ? `Học sinh ẩn danh (Lớp ${user.class_name})` : user.full_name,
      student_class: user.class_name,
      counselor_id: assignedCounselorId,
      counselor_name: counselorUser ? counselorUser.full_name : 'Cô Hoàng Thị Thu',
      date,
      time_slot,
      status: 'pending',
      notes: notes || 'Hẹn gặp trao đổi tâm lý trực tiếp',
      is_anonymous: Boolean(is_anonymous),
      created_at: new Date().toISOString()
    };

    dbStore.appointments.unshift(newAppointment);

    return res.status(201).json({
      success: true,
      message: 'Đặt lịch hẹn thành công! Lịch tư vấn đã được kiểm tra trùng lặp và ghi nhận.',
      appointment: newAppointment
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi khi tạo lịch hẹn.' });
  }
};

export const getAppointments = (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.currentUser!;
    const filteredAppointments = dbStore.getAppointmentsForUser(user);

    return res.json({
      success: true,
      count: filteredAppointments.length,
      appointments: filteredAppointments
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi khi tải danh sách lịch hẹn.' });
  }
};

export const updateAppointmentStatus = (req: AuthenticatedRequest, res: Response) => {
  try {
    const { appointmentId } = req.params;
    const { status, notes } = req.body;

    const appt = dbStore.appointments.find(a => a.id === appointmentId);
    if (!appt) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn.' });
    }

    if (status) appt.status = status;
    if (notes) appt.notes = notes;

    return res.json({
      success: true,
      message: 'Đã cập nhật trạng thái lịch hẹn.',
      appointment: appt
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật lịch hẹn.' });
  }
};
