/**
 * src/telegramService.js
 * Gửi tin nhắn nhắc nhở qua Telegram Bot
 */

import TelegramBot from 'node-telegram-bot-api';
import { config } from './config.js';
import { formatDeadline, formatTimeRemaining } from './utils/timeHelper.js';

// Khởi tạo bot một lần duy nhất (polling tắt — chỉ cần send)
const bot = new TelegramBot(config.telegram.botToken, { polling: false });

/**
 * Tạo nội dung message nhắc nhở
 * @param {object} task
 * @param {number} minutesLeft
 * @param {string} thresholdLabel - ví dụ "24 giờ"
 * @returns {string}
 */
function buildMessage(task, minutesLeft, thresholdLabel) {
  const priorityLine = task.priority
    ? `\n🎯 Độ ưu tiên: ${task.priorityIcon} ${task.priority}`
    : '';

  const statusLine = task.status ? `\n📌 Trạng thái: ${task.status}` : '';

  return (
    `${task.priorityIcon} *Task Reminder*\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `📝 *Task:* ${escapeMarkdown(task.name)}\n` +
    `⏰ *Deadline:* ${formatDeadline(task.deadline)}` +
    priorityLine +
    statusLine +
    `\n━━━━━━━━━━━━━━━━━━━━\n` +
    `⚠️ *Còn lại:* ${formatTimeRemaining(minutesLeft)}\n` +
    `_(Nhắc trước ${thresholdLabel})_`
  );
}

/**
 * Escape ký tự đặc biệt cho Telegram MarkdownV2
 * Dùng Markdown mode thông thường nên chỉ cần escape *, _, `
 * @param {string} text
 * @returns {string}
 */
function escapeMarkdown(text) {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

/**
 * Gửi reminder message đến Telegram
 * @param {object} task
 * @param {number} minutesLeft
 * @param {string} thresholdLabel
 * @returns {Promise<boolean>} true nếu thành công
 */
export async function sendReminder(task, minutesLeft, thresholdLabel) {
  const message = buildMessage(task, minutesLeft, thresholdLabel);

  try {
    await bot.sendMessage(config.telegram.chatId, message, {
      parse_mode: 'Markdown',
    });

    const now = new Date().toLocaleString('vi-VN', {
      timeZone: process.env.TZ || 'Asia/Ho_Chi_Minh',
    });
    console.log(`✅ [${now}] Đã gửi reminder: "${task.name}" — còn ${thresholdLabel}`);
    return true;
  } catch (err) {
    console.error(`❌ Lỗi khi gửi Telegram message cho "${task.name}":`, err.message);
    return false;
  }
}

/**
 * Gửi thông báo khởi động hệ thống
 */
export async function sendStartupNotification() {
  const now = new Date().toLocaleString('vi-VN', {
    timeZone: process.env.TZ || 'Asia/Ho_Chi_Minh',
  });

  try {
    await bot.sendMessage(
      config.telegram.chatId,
      `🚀 *Notion Reminder Bot* đã khởi động!\n⏱ Thời gian: ${now}\n📅 Đang theo dõi deadline của bạn...`,
      { parse_mode: 'Markdown' }
    );
    console.log('🚀 Đã gửi thông báo khởi động tới Telegram');
  } catch (err) {
    console.error('⚠️  Không thể gửi thông báo khởi động:', err.message);
  }
}
