/**
 * src/utils/timeHelper.js
 * Tiện ích xử lý thời gian và format message
 */

/**
 * Tính số phút giữa bây giờ và deadline
 * @param {string|Date} deadline
 * @returns {number} số phút còn lại (âm nếu đã qua)
 */
export function minutesUntil(deadline) {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  return Math.floor((deadlineDate - now) / (1000 * 60));
}

/**
 * Chuyển số phút thành chuỗi dễ đọc
 * @param {number} minutes
 * @returns {string}
 */
export function formatTimeRemaining(minutes) {
  if (minutes <= 0) return '⛔ Đã hết hạn!';
  if (minutes < 60) return `${minutes} phút`;
  if (minutes < 1440) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours} giờ ${mins} phút` : `${hours} giờ`;
  }
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  return hours > 0 ? `${days} ngày ${hours} giờ` : `${days} ngày`;
}

/**
 * Format deadline thành chuỗi ngày giờ đẹp
 * @param {string} deadline - ISO string
 * @returns {string}
 */
export function formatDeadline(deadline) {
  const date = new Date(deadline);
  return date.toLocaleString('vi-VN', {
    timeZone: process.env.TZ || 'Asia/Ho_Chi_Minh',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Các ngưỡng nhắc nhở (tính bằng phút)
 * threshold: mốc thời gian (phút)
 * window: khoảng chấp nhận để tránh bỏ lỡ (±window phút)
 */
export const REMINDER_THRESHOLDS = [
  { label: '24 giờ',    threshold: 24 * 60, window: 5 },
  { label: '3 giờ',     threshold: 3 * 60,  window: 3 },
  { label: '30 phút',   threshold: 30,       window: 2 },
];

/**
 * Kiểm tra xem task có cần gửi reminder ở ngưỡng nào không
 * @param {number} minutesLeft
 * @returns {{ threshold: object } | null}
 */
export function getMatchingThreshold(minutesLeft) {
  for (const t of REMINDER_THRESHOLDS) {
    if (minutesLeft >= t.threshold - t.window && minutesLeft <= t.threshold + t.window) {
      return t;
    }
  }
  return null;
}

/**
 * Tạo key duy nhất cho mỗi reminder (task + ngưỡng)
 * @param {string} taskId
 * @param {string} thresholdLabel
 * @returns {string}
 */
export function buildReminderKey(taskId, thresholdLabel) {
  return `${taskId}__${thresholdLabel}`;
}
