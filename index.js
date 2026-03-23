/**
 * index.js — Entry point
 * Notion → Telegram Automated Reminder System
 */

import { config } from './src/config.js';
import { startScheduler } from './src/scheduler.js';
import { sendStartupNotification } from './src/telegramService.js';

async function main() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  🤖 Notion → Telegram Reminder Bot');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📋 Notion Database: ${config.notion.databaseId}`);
  console.log(`💬 Telegram Chat ID: ${config.telegram.chatId}`);
  console.log(`⏰ Cron Schedule: ${config.scheduler.cronSchedule}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  try {
    // Thông báo startup qua Telegram
    await sendStartupNotification();

    // Khởi động cron scheduler
    await startScheduler();
  } catch (err) {
    console.error('\n💥 Lỗi khởi động:', err.message);
    process.exit(1);
  }
}

// Xử lý graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Bot đã dừng. Tạm biệt!');
  process.exit(0);
});

process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception:', err.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('💥 Unhandled Rejection:', reason);
  process.exit(1);
});

main();
