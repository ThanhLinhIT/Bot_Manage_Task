/**
 * src/notionService.js
 * Kết nối Notion API, lấy danh sách tasks chưa Done và có deadline
 */

import { Client } from '@notionhq/client';
import { config } from './config.js';

const notion = new Client({ auth: config.notion.apiKey });

/**
 * Priority icon mapping
 */
const PRIORITY_ICONS = {
  High: '🔥',
  Medium: '⚡',
  Low: '🔵',
};

/**
 * Lấy icon priority (fallback về ◻️)
 * @param {string|undefined} priority
 * @returns {string}
 */
function getPriorityIcon(priority) {
  return PRIORITY_ICONS[priority] ?? '◻️';
}

/**
 * Parse một Notion page thành object task đơn giản
 * @param {object} page - Notion page object
 * @returns {object|null}
 */
function parsePage(page) {
  try {
    const props = page.properties;

    // --- Name (title) ---
    const nameArr = props?.Name?.title ?? props?.Task?.title ?? [];
    const name = nameArr.map((t) => t.plain_text).join('') || '(Không có tên)';

    // --- Deadline (date) ---
    const deadlineRaw = props?.Deadline?.date?.start ?? null;
    if (!deadlineRaw) return null; // bỏ qua task không có deadline

    // --- Status (select) ---
    const status = props?.Status?.select?.name ?? '';
    if (status === 'Done') return null; // bỏ qua task đã xong

    // --- Priority (select, optional) ---
    const priority = props?.Priority?.select?.name ?? undefined;

    return {
      id: page.id,
      name,
      deadline: deadlineRaw,
      status,
      priority,
      priorityIcon: getPriorityIcon(priority),
      url: page.url,
    };
  } catch (err) {
    console.error('⚠️  Không thể parse Notion page:', err.message);
    return null;
  }
}

/**
 * Lấy tất cả tasks từ Notion database
 * - Status != "Done"
 * - Deadline không rỗng (filter phía client vì Notion filter date phức tạp)
 * @returns {Promise<Array>}
 */
export async function fetchPendingTasks() {
  const tasks = [];
  let cursor = undefined;

  try {
    do {
      const response = await notion.databases.query({
        database_id: config.notion.databaseId,
        filter: {
          and: [
            {
              property: 'Status',
              select: { does_not_equal: 'Done' },
            },
            {
              property: 'Deadline',
              date: { is_not_empty: true },
            },
          ],
        },
        start_cursor: cursor,
        page_size: 100,
      });

      for (const page of response.results) {
        const task = parsePage(page);
        if (task) tasks.push(task);
      }

      cursor = response.has_more ? response.next_cursor : undefined;
    } while (cursor);

    console.log(`📋 Đã tải ${tasks.length} task(s) từ Notion`);
    return tasks;
  } catch (err) {
    console.error('❌ Lỗi khi truy vấn Notion API:', err.message);
    return [];
  }
}
