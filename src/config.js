/**
 * src/config.js
 * Load và validate toàn bộ environment variables
 */

import 'dotenv/config';

function requireEnv(key) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`❌ Missing required environment variable: ${key}`);
  }
  return value;
}

export const config = {
  notion: {
    apiKey: requireEnv('NOTION_API_KEY'),
    databaseId: requireEnv('NOTION_DATABASE_ID'),
  },
  telegram: {
    botToken: requireEnv('TELEGRAM_BOT_TOKEN'),
    chatId: requireEnv('TELEGRAM_CHAT_ID'),
  },
  scheduler: {
    cronSchedule: process.env.CRON_SCHEDULE || '* * * * *',
  },
  storage: {
    sentRemindersFile: process.env.SENT_REMINDERS_FILE || './data/sent_reminders.json',
  },
};
