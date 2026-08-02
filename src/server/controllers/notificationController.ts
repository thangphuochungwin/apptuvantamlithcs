import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { dbStore } from '../db/store.js';
import { SOSNotification } from '../../types.js';

/**
 * LỚP 3: CONTROLLER - NOTIFICATION CONTROLLER (XỬ LÝ SỰ KIỆN SOS KHẨN CẤP)
 */

export const triggerSOS = (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.currentUser!;
    const { location, trigger_reason } = req.body;

    const newSOS: SOSNotification = {
      id: `sos-${Date.now()}`,
      student_id: user.id,
      student_name: user.full_name,
      student_class: user.class_name,
      location: location || `Lớp ${user.class_name} / Khuôn viên nhà trường`,
      trigger_reason: trigger_reason || 'Kích hoạt nút SOS Khẩn cấp',
      timestamp: new Date().toISOString(),
      status: 'active'
    };

    dbStore.sosAlerts.unshift(newSOS);

    // GIẢ LẬP GỬI THÔNG BÁO KHẨN CẤP (EMAIL / WEBHOOK / SMS) CHO BGH VÀ BAN TƯ VẤN
    console.log(`[SOS ALERT TRIGGERED] 🚨 Học sinh: ${user.full_name} (${user.class_name}) | Vị trí: ${newSOS.location}`);
    console.log(` -> Đã phát đi tín hiệu khẩn cấp đến Email Ban Giám Hiệu & Webhook Phòng Tư Vấn Học Đường.`);

    return res.status(201).json({
      success: true,
      message: ' TÍN HIỆU SOS ĐÃ ĐƯỢC PHÁT ĐI KHẨN CẤP! Ban tư vấn và BGH đã nhận cảnh báo và sẽ có mặt ngay.',
      sosAlert: newSOS,
      emergencyHotlines: [
        { label: 'Tổng đài quốc gia Bảo vệ Trẻ em', number: '111' },
        { label: 'Hotline Trưởng Ban Tư Vấn Học Đường', number: '0988.123.456' },
        { label: 'Y tế / Bảo vệ Nhà trường', number: '024.3838.9999' }
      ]
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi phát tín hiệu khẩn cấp.' });
  }
};

export const getActiveSOS = (req: AuthenticatedRequest, res: Response) => {
  try {
    return res.json({
      success: true,
      count: dbStore.sosAlerts.length,
      alerts: dbStore.sosAlerts
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi lấy danh sách tín hiệu SOS.' });
  }
};

export const resolveSOS = (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.currentUser!;
    const { sosId } = req.params;
    const { notes } = req.body;

    const alert = dbStore.sosAlerts.find(a => a.id === sosId);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi SOS.' });
    }

    alert.status = 'handled';
    alert.handled_by = user.full_name;
    alert.handled_at = new Date().toISOString();
    alert.notes = notes || 'Đã can thiệp trực tiếp và đảm bảo an toàn cho học sinh.';

    return res.json({
      success: true,
      message: 'Đã xử lý xong cảnh báo SOS khẩn cấp.',
      alert
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật xử lý SOS.' });
  }
};
