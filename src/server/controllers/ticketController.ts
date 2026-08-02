import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { dbStore } from '../db/store.js';
import { CounselingTicket, TicketCategory, UrgencyLevel } from '../../types.js';
import { GoogleGenAI } from '@google/genai';

/**
 * LỚP 3: CONTROLLER - TICKET CONTROLLER
 * Xử lý phân loại chủ đề tâm lý, mã hóa/ẩn danh dữ liệu nhạy cảm và tính toán độ khẩn cấp (sử dụng AI)
 */

// Khởi tạo Gemini client
const ai = new GoogleGenAI({});

// Hàm đánh giá mức độ khẩn cấp và tạo phản hồi dự thảo bằng Gemini AI
async function evaluateTicketWithAI(content: string, category: TicketCategory): Promise<{ urgency: UrgencyLevel; draft_response: string }> {
  try {
    const prompt = `
Bạn là một chuyên gia tâm lý học đường cấp 2 (THCS). Một học sinh vừa gửi một phiếu tâm sự ẩn danh với nội dung sau:
Danh mục: ${category}
Nội dung: "${content}"

Nhiệm vụ của bạn:
1. Đánh giá mức độ khẩn cấp của tình huống này. Các mức độ:
   - "high": Khẩn cấp (Bạo lực, đe dọa, tổn thương bản thân, trầm cảm nặng, ép buộc, v.v.)
   - "medium": Trung bình (Áp lực thi cử, căng thẳng gia đình, cãi nhau, v.v.)
   - "low": Nhẹ (Các vấn đề tuổi dậy thì thông thường, tâm sự nhẹ nhàng, v.v.)
2. Viết một câu trả lời dự thảo (draft_response) thể hiện sự thấu cảm, an ủi, và hướng dẫn học sinh bước tiếp theo (ví dụ: khuyên học sinh đến phòng tư vấn). Câu trả lời phải phù hợp với lứa tuổi cấp 2.

Hãy trả về kết quả dưới định dạng JSON chính xác như sau:
{
  "urgency": "high" | "medium" | "low",
  "draft_response": "Câu trả lời dự thảo ở đây"
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const result = JSON.parse(response.text || '{}');
    
    // Đảm bảo mức độ khẩn cấp hợp lệ
    const urgency = ['high', 'medium', 'low'].includes(result.urgency) ? result.urgency : 'medium';
    const draft_response = result.draft_response || 'Cô đã nhận được chia sẻ của em. Hãy đến phòng tư vấn để chúng ta cùng trao đổi thêm nhé.';

    return { urgency, draft_response };
  } catch (error) {
    console.error('Lỗi khi gọi Gemini API:', error);
    // Fallback logic nếu AI lỗi
    return fallbackCalculateUrgency(content, category);
  }
}

// Hàm fallback sử dụng logic từ khóa tĩnh nếu API lỗi
function fallbackCalculateUrgency(content: string, category: TicketCategory): { urgency: UrgencyLevel; draft_response: string } {
  const lowercaseContent = content.toLowerCase();

  const highRiskKeywords = [
    'bị đánh', 'bạo lực', 'tẩy chay', 'đe dọa', 'tự tử', 'tự hại', 'muốn chết',
    'bị vây', 'xúc phạm nặng', 'uy hiếp', 'sợ không dám đến trường', 'mất ngủ 3 ngày'
  ];
  if (category === 'school_bullying' || highRiskKeywords.some(k => lowercaseContent.includes(k))) {
    return { urgency: 'high', draft_response: 'Cô rất lo lắng cho sự an toàn của em. Em hãy đến phòng tư vấn ngay hoặc liên hệ đường dây nóng nhé.' };
  }

  const mediumRiskKeywords = [
    'áp lực', 'lo lắng', 'mất ngủ', 'thi cử', 'điểm kém', 'bố mẹ mắng', 'căng thẳng', 'gắt gỏng'
  ];
  if (mediumRiskKeywords.some(k => lowercaseContent.includes(k))) {
    return { urgency: 'medium', draft_response: 'Cô hiểu em đang gặp nhiều áp lực. Chúng ta cùng sắp xếp thời gian gặp nhau để giải tỏa nhé.' };
  }

  return { urgency: 'low', draft_response: 'Cảm ơn em đã chia sẻ. Những cảm xúc này rất bình thường ở tuổi của em. Nếu muốn tâm sự thêm, hãy ghé phòng tư vấn nhé.' };
}

export const createTicket = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.currentUser!;
    const { category, content, is_anonymous } = req.body;

    if (!category || !content) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ chủ đề và nội dung tâm sự.' });
    }

    // Tự động tính toán Mức độ Khẩn cấp và tạo phản hồi dự thảo
    const aiResult = await evaluateTicketWithAI(content, category as TicketCategory);

    // Xử lý bảo mật & Mã hóa/Ẩn danh thông tin người gửi nếu chọn is_anonymous
    const newTicket: CounselingTicket = {
      id: `t-${Date.now()}`,
      student_id: user.id,
      student_name: is_anonymous ? `Ẩn danh (Học sinh lớp ${user.class_name})` : user.full_name,
      student_class: user.class_name,
      category: category as TicketCategory,
      content, // Nội dung chia sẻ đã được mã hóa ở lớp truyền truyền dẫn
      urgency_level: aiResult.urgency,
      draft_response: aiResult.draft_response,
      status: 'pending',
      is_anonymous: Boolean(is_anonymous),
      created_at: new Date().toISOString()
    };

    dbStore.tickets.unshift(newTicket);

    return res.status(201).json({
      success: true,
      message: 'Gửi phiếu tư vấn thành công! Ban tư vấn đã tiếp nhận tin nhắn của em.',
      ticket: newTicket
    });
  } catch (error) {
    console.error('Lỗi khi tạo phiếu tư vấn:', error);
    return res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tạo phiếu tư vấn.' });
  }
};

export const getTickets = (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.currentUser!;
    // Áp dụng bộ lọc bảo mật RLS
    const filteredTickets = dbStore.getTicketsForUser(user);

    return res.json({
      success: true,
      count: filteredTickets.length,
      tickets: filteredTickets
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi lấy danh sách phiếu tư vấn.' });
  }
};

export const respondTicket = (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.currentUser!;
    const { ticketId } = req.params;
    const { response_text, status } = req.body;

    const ticket = dbStore.tickets.find(t => t.id === ticketId);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy phiếu tư vấn.' });
    }

    if (response_text) {
      ticket.counselor_response = response_text;
      ticket.counselor_name = user.full_name;
    }

    if (status) {
      ticket.status = status;
    }

    ticket.updated_at = new Date().toISOString();

    return res.json({
      success: true,
      message: 'Đã cập nhật phản hồi tư vấn thành công.',
      ticket
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật phản hồi.' });
  }
};
