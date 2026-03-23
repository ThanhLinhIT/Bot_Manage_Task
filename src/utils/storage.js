/**
 * src/utils/storage.js
 * Lưu trữ danh sách reminders đã gửi vào file JSON
 * Tránh spam duplicate notifications
 */

import fs from 'fs/promises';
import path from 'path';
import { config } from '../config.js';

const FILE_PATH = path.resolve(config.storage.sentRemindersFile);

/**
 * Đọc danh sách reminders đã gửi từ file
 * @returns {Promise<Set<string>>}
 */
export async function loadSentReminders() {
  try {
    const raw = await fs.readFile(FILE_PATH, 'utf-8');
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    // File chưa tồn tại → trả về Set rỗng
    return new Set();
  }
}

/**
 * Lưu danh sách reminders đã gửi vào file
 * @param {Set<string>} sentSet
 */
export async function saveSentReminders(sentSet) {
  try {
    const dir = path.dirname(FILE_PATH);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(FILE_PATH, JSON.stringify([...sentSet], null, 2), 'utf-8');
  } catch (err) {
    console.error('⚠️  Không thể lưu sent_reminders.json:', err.message);
  }
}

/**
 * Kiểm tra xem reminder này đã từng được gửi chưa
 * @param {Set<string>} sentSet
 * @param {string} key
 * @returns {boolean}
 */
export function isAlreadySent(sentSet, key) {
  return sentSet.has(key);
}

/**
 * Đánh dấu reminder đã gửi
 * @param {Set<string>} sentSet
 * @param {string} key
 */
export function markAsSent(sentSet, key) {
  sentSet.add(key);
}
