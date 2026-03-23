/**
 * src/scheduler.js
 * Cron job — chạy mỗi phút, kiểm tra deadline và gửi reminders
 */

import cron from 'node-cron';
import { config } from './config.js';
import { fetchPendingTasks } from './notionService.js';
import { sendReminder } from './telegramService.js';
import {
  minutesUntil,
  getMatchingThreshold,
  buildReminderKey,
} from './utils/timeHelper.js';
import {
  loadSentReminders,
  saveSentReminders,
  isAlreadySent,
  markAsSent,
} from './utils/storage.js';

// In-memory cache để không cần đọc file mỗi phút
let sentReminders = new Set();

/**
 * Xử lý logic reminder cho tất cả tasks
 */
async function runReminderCheck() {
  const now = new Date().toLocaleString('vi-VN', {
    timeZone: process.env.TZ || 'Asia/Ho_Chi_Minh',
  });
  console.log(`\n🔄 [${now}] Đang kiểm tra tasks...`);

  // 1. Tải tasks từ Notion
  const tasks = await fetchPendingTasks();
  if (tasks.length === 0) {
    console.log('ℹ️  Không có task nào cần nhắc nhở.');
    return;
  }

  let sentCount = 0;

  // 2. Duyệt qua từng task
  for (const task of tasks) {
    const minutesLeft = minutesUntil(task.deadline);

    // Bỏ qua task đã hết hạn (quá 60 phút)
    if (minutesLeft < -60) continue;

    // Kiểm tra xem có khớp ngưỡng nào không
    const matched = getMatchingThreshold(minutesLeft);
    if (!matched) continue;

    // Tạo key duy nhất để tránh gửi trùng
    const key = buildReminderKey(task.id, matched.label);
    if (isAlreadySent(sentReminders, key)) {
      console.log(`⏭️  Bỏ qua (đã gửi): "${task.name}" — ${matched.label}`);
      continue;
    }

    // Gửi reminder
    const success = await sendReminder(task, minutesLeft, matched.label);
    if (success) {
      markAsSent(sentReminders, key);
      sentCount++;
    }
  }

  // 3. Lưu vào file nếu có gì mới
  if (sentCount > 0) {
    await saveSentReminders(sentReminders);
    console.log(`💾 Đã lưu ${sentCount} reminder mới vào storage`);
  }
}

/**
 * Khởi động cron job
 */
export async function startScheduler() {
  // Load reminders đã gửi từ file vào bộ nhớ
  sentReminders = await loadSentReminders();
  console.log(`📂 Đã tải ${sentReminders.size} reminder(s) đã gửi từ storage`);

  const schedule = config.scheduler.cronSchedule;

  if (!cron.validate(schedule)) {
    throw new Error(`❌ Cron schedule không hợp lệ: "${schedule}"`);
  }

  console.log(`⏰ Cron job bắt đầu với schedule: "${schedule}"`);

  // Chạy ngay lần đầu khi khởi động
  await runReminderCheck();

  // Sau đó chạy theo cron schedule
  cron.schedule(schedule, async () => {
    try {
      await runReminderCheck();
    } catch (err) {
      console.error('❌ Lỗi trong cron job:', err.message);
    }
  });
}
