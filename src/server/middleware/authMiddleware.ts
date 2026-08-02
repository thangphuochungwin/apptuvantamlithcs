import { Request, Response, NextFunction } from 'express';
import { dbStore } from '../db/store.js';
import { UserRole, User } from '../../types.js';

/**
 * LỚP 2: MIDDLEWARE - HÀNG RÀO BẢO MẬT VÀ PHÂN QUYỀN
 */

export interface AuthenticatedRequest extends Request {
  currentUser?: User;
}

/**
 * 1. Auth Middleware: Kiểm tra tính hợp lệ của Token / Header người dùng
 */
export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // Lấy User ID hoặc Token từ Header Authorization hoặc x-user-id
  const userId = (req.headers['x-user-id'] as string) || (req.headers['authorization']?.replace('Bearer ', ''));

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Lỗi xác thực (401): Bạn cần đăng nhập để truy cập tài nguyên này.'
    });
  }

  const user = dbStore.users.find(u => u.id === userId || u.student_code === userId);

  if (!user) {
    return res.status(403).json({
      success: false,
      message: 'Mã xác thực không hợp lệ hoặc tài khoản đã bị khóa.'
    });
  }

  // Gắn thông tin User hiện tại vào Request object
  req.currentUser = user;
  next();
};

/**
 * 2. Role Middleware: Phân quyền chặt chẽ theo vai trò
 * Ngăn chặn Học sinh truy cập vào API / Dashboard dành riêng cho Giáo viên & Ban tư vấn
 */
export const requireRoles = (allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.currentUser) {
      return res.status(401).json({ success: false, message: 'Chưa xác thực người dùng.' });
    }

    if (!allowedRoles.includes(req.currentUser.role)) {
      return res.status(403).json({
        success: false,
        message: `Từ chối truy cập (403): Vai trò '${req.currentUser.role}' không có quyền truy cập vào chức năng này của Ban tư vấn/Giáo viên.`
      });
    }

    next();
  };
};
