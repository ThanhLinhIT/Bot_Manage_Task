# 🤖 Notion → Telegram Reminder Bot

Hệ thống tự động gửi nhắc nhở deadline từ **Notion** đến **Telegram** theo thời gian thực.

---

## 📁 Cấu trúc project

```
BOT TELE NOTION/
├── src/
│   ├── config.js              # Load & validate env vars
│   ├── notionService.js       # Kết nối Notion API
│   ├── telegramService.js     # Gửi message Telegram
│   ├── scheduler.js           # Cron job logic
│   └── utils/
│       ├── timeHelper.js      # Xử lý thời gian
│       └── storage.js         # Lưu reminders đã gửi
├── data/                      # Tự tạo khi chạy
│   └── sent_reminders.json    # Lịch sử reminders đã gửi
├── index.js                   # Entry point
├── .env                       # Biến môi trường (phải tự điền)
├── .env.example               # File mẫu
└── package.json
```

---

## 🔑 Cách lấy các API keys

### 1. NOTION_API_KEY
1. Vào **https://www.notion.so/my-integrations**
2. Nhấn **"New integration"** → đặt tên → chọn workspace
3. Copy **"Internal Integration Token"** (`secret_xxx...`)
4. Vào database của bạn → **"..."** → **"Add connections"** → chọn integration vừa tạo

### 2. NOTION_DATABASE_ID
- Mở database trong Notion (dạng Full Page)
- Copy URL: `https://www.notion.so/{workspace}/`**`xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`**`?v=...`
- Phần **32 ký tự** sau workspace chính là DATABASE_ID

### 3. TELEGRAM_BOT_TOKEN
1. Mở Telegram → tìm **@BotFather**
2. Gõ `/newbot` → đặt tên bot → đặt username (phải kết thúc bằng `bot`)
3. Copy **token** được cấp (`1234567890:ABCdef...`)

### 4. TELEGRAM_CHAT_ID
1. Mở Telegram → tìm **@userinfobot**
2. Gõ `/start` → bot sẽ trả về `Id: 123456789`
3. Đó chính là CHAT_ID của bạn

---

## 🚀 Cách chạy

### Bước 1: Cài đặt dependencies
```bash
npm install
```

### Bước 2: Điền thông tin vào `.env`
```env
NOTION_API_KEY=secret_xxxxxxxx
NOTION_DATABASE_ID=xxxxxxxx
TELEGRAM_BOT_TOKEN=1234567890:ABCdef...
TELEGRAM_CHAT_ID=123456789
CRON_SCHEDULE=* * * * *
TZ=Asia/Ho_Chi_Minh
```

### Bước 3: Chạy bot
```bash
# Production
npm start

# Development (auto-restart khi sửa file)
npm run dev
```

---

## 🗃️ Cấu trúc Notion Database

| Cột | Kiểu | Bắt buộc | Ghi chú |
|-----|------|-----------|---------|
| **Name** | Title | ✅ | Tên task |
| **Deadline** | Date (với time) | ✅ | Phải bật "Include time" |
| **Status** | Select | ✅ | Các option: `Todo`, `Doing`, `Done` |
| **Priority** | Select | ❌ | Các option: `High`, `Medium`, `Low` |

> ⚠️ Bật **"Include time"** trong trường Deadline để thời gian chính xác!

---

## ⏰ Reminder Logic

Bot sẽ gửi thông báo tại 3 mốc thời gian:

| Mốc | Cửa sổ chấp nhận |
|-----|-----------------|
| 24 giờ trước deadline | ±5 phút |
| 3 giờ trước deadline | ±3 phút |
| 30 phút trước deadline | ±2 phút |

> Mỗi reminder chỉ gửi **1 lần duy nhất** (lưu vào `data/sent_reminders.json`)

---

## 📱 Ví dụ tin nhắn Telegram

```
🔥 Task Reminder
━━━━━━━━━━━━━━━━━━━━
📝 Task: Nộp báo cáo đồ án
⏰ Deadline: T2, 24/03/2026, 08:00
🎯 Độ ưu tiên: 🔥 High
📌 Trạng thái: Doing
━━━━━━━━━━━━━━━━━━━━
⚠️ Còn lại: 3 giờ
_(Nhắc trước 3 giờ)_
```

---

## 🔧 Tùy chỉnh

### Thay đổi tần suất kiểm tra
Sửa `CRON_SCHEDULE` trong `.env`:
```
* * * * *    # Mỗi phút (mặc định)
*/5 * * * *  # Mỗi 5 phút
0 * * * *    # Mỗi giờ
```

### Thêm ngưỡng nhắc nhở
Sửa `REMINDER_THRESHOLDS` trong `src/utils/timeHelper.js`:
```js
export const REMINDER_THRESHOLDS = [
  { label: '48 giờ', threshold: 48 * 60, window: 5 },  // Thêm mốc 48h
  { label: '24 giờ', threshold: 24 * 60, window: 5 },
  { label: '3 giờ',  threshold: 3 * 60,  window: 3 },
  { label: '30 phút', threshold: 30,      window: 2 },
];
```

---

## 🐛 Troubleshooting

| Lỗi | Nguyên nhân | Giải pháp |
|-----|------------|-----------|
| `Missing required environment variable` | Chưa điền `.env` | Điền đủ 4 biến bắt buộc |
| `401 Unauthorized` (Notion) | API key sai hoặc chưa add integration | Kiểm tra lại key và kết nối integration với database |
| `400 Bad Request` (Telegram) | BOT_TOKEN sai | Kiểm tra token từ @BotFather |
| `403 Forbidden` (Telegram) | CHAT_ID sai hoặc chưa `/start` bot | Nhắn `/start` cho bot trước |
| `0 tasks` fetched | DATABASE_ID sai hoặc filter không khớp | Kiểm tra tên cột trong Notion |
