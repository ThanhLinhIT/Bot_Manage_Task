import 'dotenv/config';
import { Client } from '@notionhq/client';

console.log('=== DEBUG REPORT ===\n');

// 1. Kiểm tra env vars
console.log('[1] ENV VARS:');
console.log('  NOTION_API_KEY    :', process.env.NOTION_API_KEY ? '✅ có (' + process.env.NOTION_API_KEY.slice(0,10) + '...)' : '❌ thiếu');
console.log('  NOTION_DATABASE_ID:', process.env.NOTION_DATABASE_ID ? '✅ ' + process.env.NOTION_DATABASE_ID : '❌ thiếu');
console.log('  BOT_TOKEN         :', process.env.TELEGRAM_BOT_TOKEN ? '✅ có' : '❌ thiếu');
console.log('  CHAT_ID           :', process.env.TELEGRAM_CHAT_ID ?? '❌ thiếu');
console.log('');

// 2. Kiểm tra Notion database
console.log('[2] NOTION DATABASE:');
const notion = new Client({ auth: process.env.NOTION_API_KEY });
try {
  const db = await notion.databases.retrieve({ database_id: process.env.NOTION_DATABASE_ID });
  console.log('  ✅ Kết nối OK! Database:', db.title?.[0]?.plain_text ?? '(no title)');

  // In ra tên các properties
  const props = Object.entries(db.properties).map(([k,v]) => `${k} (${v.type})`);
  console.log('  📋 Properties:', props.join(', '));
} catch(e) {
  console.error('  ❌ LỖI NOTION:', e.code);
  console.error('     Message   :', e.message);
  if (e.code === 'object_not_found') {
    console.error('\n  👉 FIX: Database không tìm thấy. Có thể do:');
    console.error('     1. DATABASE_ID sai');
    console.error('     2. Chưa "Share" database với Integration của bạn');
    console.error('     → Vào Notion database → "..." → "Add connections" → chọn integration');
  }
  if (e.code === 'unauthorized') {
    console.error('\n  👉 FIX: NOTION_API_KEY sai hoặc hết hạn');
  }
}

// 3. Kiểm tra Telegram (gửi 1 tin nhắn test)
console.log('\n[3] TELEGRAM BOT:');
try {
  const url = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/getMe`;
  const res = await fetch(url);
  const json = await res.json();
  if (json.ok) {
    console.log('  ✅ Bot OK! Tên bot:', json.result.first_name, '(@' + json.result.username + ')');
  } else {
    console.error('  ❌ LỖI TELEGRAM getMe:', json.description);
  }
} catch(e) {
  console.error('  ❌ Lỗi kết nối Telegram:', e.message);
}

console.log('\n=== END DEBUG ===');
