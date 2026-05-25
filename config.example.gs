// ╔══════════════════════════════════════════════════════════════╗
//   CONFIG.EXAMPLE.GS — RENAME TO config.gs AND FILL YOUR VALUES
// ╚══════════════════════════════════════════════════════════════╝

// ⚠️ IMPORTANT: DO NOT COMMIT THIS FILE WITH REAL VALUES
// See .gitignore — config.gs is already blocked from GitHub

// STEP 1: Copy this file as config.gs
// STEP 2: Replace the values below with YOUR actual credentials
// STEP 3: Google Apps Script will automatically load these values
// STEP 4: NEVER commit config.gs to GitHub (it's in .gitignore)

// ═══════════════════════════════════════════════════════════════
//   YOUR CONFIGURATION — FILL THESE 4 VALUES
// ═══════════════════════════════════════════════════════════════

// 1️⃣ TELEGRAM BOT TOKEN
// Get from @BotFather on Telegram
var TELEGRAM_TOKEN = "YOUR_TELEGRAM_BOT_TOKEN_HERE";

// 2️⃣ TELEGRAM CHAT ID
// Send a message to your bot, then get ID from https://api.telegram.org/botYOUR_TOKEN/getUpdates
var TELEGRAM_CHAT_ID = "YOUR_TELEGRAM_CHAT_ID_HERE";

// 3️⃣ GOOGLE SHEET ID
// Open your Google Sheet, copy from URL: https://docs.google.com/spreadsheets/d/[THIS_IS_YOUR_ID]/edit
var SHEET_ID = "YOUR_GOOGLE_SHEET_ID_HERE";

// 4️⃣ COLLEGE EMAIL (Optional - for filtering specific emails)
// Example: "student@college.edu"
var COLLEGE_EMAIL = "YOUR_COLLEGE_EMAIL_HERE";

// ═══════════════════════════════════════════════════════════════
//   HOW TO GET THESE VALUES
// ═══════════════════════════════════════════════════════════════

/*

📱 TELEGRAM BOT TOKEN:
  1. Open Telegram and search for @BotFather
  2. Send /newbot
  3. Follow the steps and copy your token
  Example: 123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11

💬 TELEGRAM CHAT ID:
  1. Create a Telegram Bot with BotFather (step above)
  2. Send any message to your bot in Telegram
  3. Go to: https://api.telegram.org/botYOUR_TOKEN_HERE/getUpdates
  4. Look for "chat": { "id": 123456789 } — that's your CHAT_ID
  Example: 987654321

📊 GOOGLE SHEET ID:
  1. Create a new Google Sheet: https://sheets.new
  2. Copy from the URL: https://docs.google.com/spreadsheets/d/[THIS_PART]/edit
  Example: 1a2b3c4d5e6f7g8h9i10j11k12l13m14n

📧 COLLEGE EMAIL:
  Optional. Your college email for filtering emails
  Example: yourname@college.edu

*/

// ═══════════════════════════════════════════════════════════════
// 🔒 SECURITY NOTES
// ═══════════════════════════════════════════════════════════════

/*

✅ WHAT TO DO:
  • Keep config.gs ONLY on your local machine
  • Never commit config.gs to GitHub
  • The .gitignore file blocks config.gs automatically
  • Share only Code.gs and config.example.gs with others

❌ DO NOT:
  • Push config.gs to GitHub
  • Share TELEGRAM_TOKEN publicly
  • Share CHAT_ID with untrusted people
  • Post SHEET_ID in public forums
  • Share config.gs over email/messaging

🔑 IF COMPROMISED:
  • Delete the Telegram bot immediately (@BotFather /revoke)
  • Create a new bot and update the token
  • Change sharing permissions on Google Sheet
  • Generate new token and update config.gs

*/
