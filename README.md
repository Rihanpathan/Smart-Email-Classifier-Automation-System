# 🤖 Smart Email Classifier & Automation System

[![Stack: Google Apps Script](https://img.shields.io/badge/Stack-Google%20Apps%20Script-4285F4?style=for-the-badge&logo=google-apps-script&logoColor=white)](https://developers.google.com/apps-script)
[![Stack: Gmail API](https://img.shields.io/badge/API-Gmail-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](https://developers.google.com/gmail/api)
[![Stack: Google Sheets](https://img.shields.io/badge/Database-Google%20Sheets-34A853?style=for-the-badge&logo=google-sheets&logoColor=white)](https://docs.google.com/spreadsheets)
[![Stack: Telegram Bot](https://img.shields.io/badge/Alerts-Telegram%20Bot-26A69A?style=for-the-badge&logo=telegram&logoColor=white)](https://core.telegram.org/bots/api)
[![Architecture: Serverless](https://img.shields.io/badge/Architecture-Serverless%2024%2F7-8E44AD?style=for-the-badge)](https://script.google.com)

A robust, **zero-cost, serverless email automation pipeline** running 24/7 on Google's cloud infrastructure. The system automatically monitors multiple Gmail inboxes, processes and classifies incoming mail, extracts deadline dates with rule-based NLP logic, updates a color-coded Google Sheet, and delivers real-time notifications and daily digests directly to Telegram.

---

## 🌟 Key Highlights & Capabilities

* **Zero-Cost & Serverless:** Built entirely on Google's cloud infrastructure, bypassing any hosting or maintenance fees while achieving **always-on 24/7 operation**.
* **Intelligent Rule-Based NLP:** Automatically monitors two Gmail inboxes every **15 minutes**, parsing email content (subject, body, sender) and classifying them into clear categories: **Jobs, Hackathons, Deadlines, College Notices, and Others**.
* **Smart Deadline Extraction & Urgency Tagging:** Scans email text to extract deadlines (e.g., *"by tomorrow"*, *"20th May"*, *"May 20"*), calculates days remaining, and assigns urgency levels (`🚨 URGENT` / `⚠️ HIGH` / `🟢 NORMAL`).
* **Visual Google Sheets Hub:** Appends extracted data into designated spreadsheet tabs with automated background color-coding based on email urgency for rapid visual status updates.
* **Instant Telegram Push Notifications:** Delivers real-time critical alerts to your Telegram chat for `🚨 URGENT` items so you never miss a vital opportunity.
* **8 AM Daily Digest & Calendar Reminders:** Syncs with Google Calendar to compile a clean, formatted morning digest of new emails and upcoming tasks, pushed directly to Telegram every morning at 8:00 AM.

---

## 🔄 Technical Evolution: N8N ➡️ Google Apps Script

```mermaid
graph TD
    %% Define styles
    classDef n8n fill:#FF6C37,stroke:#333,stroke-width:1px,color:#fff;
    classDef gas fill:#4285F4,stroke:#333,stroke-width:1px,color:#fff;
    classDef source fill:#EAEAEA,stroke:#333,stroke-width:1px,color:#333;
    classDef dest fill:#34A853,stroke:#333,stroke-width:1px,color:#fff;
    classDef alert fill:#26A69A,stroke:#333,stroke-width:1px,color:#fff;

    %% Nodes
    N8N[Initial Prototype: N8N<br>⚠️ Local execution limits<br>⚠️ Machine must be online]:::n8n
    GAS[Final Architecture: Google Apps Script<br>✅ Serverless 24/7 operation<br>✅ Zero cost & zero maintenance]:::gas
    
    Gmail[(Gmail Inboxes)]:::source
    Sheet[(Google Sheets<br>Categorized & Color-coded)]:::dest
    Calendar[(Google Calendar<br>Events Parsing)]:::source
    Telegram[Telegram Channel / Chat<br>Instant Alerts & Daily Digests]:::alert

    %% Flow
    N8N -.->|Re-architected| GAS
    Gmail -->|Polls every 15 min| GAS
    Calendar -->|Fetch daily events| GAS
    GAS -->|Classifies & appends| Sheet
    GAS -->|Pushes urgent alerts & daily digests| Telegram
```

### Why the Architecture Shifted?
1. **Initial Prototype (N8N):** The system was originally prototyped in N8N. While highly visual and functional, local execution posed severe limitations: the local host machine had to remain continuously powered on and online to run the cron schedules.
2. **Re-engineered Solution (Google Apps Script):** The entire pipeline was re-architected to Google Apps Script. Running serverless directly on Google's cloud servers guarantees **100% uptime**, eliminates local hardware dependency, and scales seamlessly within free-tier quotas.

---

## 📊 Pipeline Data Routing

All processed emails are cataloged in a central **Google Sheet** divided into dedicated tabs for organized retrieval. Row colors automatically dynamically update based on urgency:

| Tab Name | Purpose | Header Fields | Formatting Style |
| :--- | :--- | :--- | :--- |
| **🏆 Hackathons** | Competition sign-ups & Ideathons | `Date Received`, `Account`, `Subject`, `Sender`, `Deadline Date`, `Days Left`, `Urgency`, `Action Needed`, `Msg ID` | Urgent: Red `#f4cccc` |
| **💼 Jobs** | Internships, job openings, off-campus drives | `Date Received`, `Account`, `Subject`, `Sender`, `Deadline Date`, `Days Left`, `Urgency`, `Action Needed`, `Msg ID` | High: Yellow `#fce8b2` |
| **⏰ Deadlines** | Submissions, assignments, registry closures | `Date Received`, `Account`, `Subject`, `Sender`, `Deadline Date`, `Days Left`, `Urgency`, `Action Needed`, `Msg ID` | Normal: Green `#d9ead3` |
| **🎓 College** | College notices, exam schedules, revaluation circulars | `Date Received`, `Account`, `Subject`, `Sender`, `Deadline Date`, `Days Left`, `Urgency`, `Action Needed`, `Msg ID` | Green `#d9ead3` |
| **📋 Others** | General emails not matching rules | `Date Received`, `Account`, `Subject`, `Sender`, `Deadline Date`, `Days Left`, `Urgency`, `Action Needed`, `Msg ID` | Green `#d9ead3` |
| **📅 Calendar** | 7-day upcoming personal Google Calendar events | `Event Title`, `Date`, `Days Away`, `Time`, `Description`, `Urgency` | Dynamic |
| **Processed** | Internal database tracking to prevent duplicate logs | `Msg ID`, `Processed At` | Plain Text |

---

## 📁 Repository Structure

```
smart-email-classifier/
├── Code.gs                 # Main Google Apps Script engine (core automation logic)
├── config.example.gs       # Setup template for your environment variables
├── config.gs               # YOUR SECRETS (Excluded from Git — created locally)
├── .gitignore              # Automatic Git shield preventing credential leakage
├── SECURITY.md             # Security policies & secret-leak prevention guide
├── GITHUB_GUIDE.md        # Walkthrough to deploy your private script to GitHub
└── START_HERE.md           # Interactive quick setup checklist
```

---

## 🚀 Quick Setup & Deployment

Get your own serverless email automation pipeline running in under **5 minutes**:

### Step 1: Create your Local Configuration
1. Duplicate `config.example.gs` and rename the copy to `config.gs`.
2. Fill in the required variables inside `config.gs`:
   ```javascript
   var TELEGRAM_TOKEN   = "YOUR_BOT_TOKEN";     // From Telegram's @BotFather
   var TELEGRAM_CHAT_ID = "YOUR_CHAT_ID";       // From getUpdates API call
   var SHEET_ID         = "YOUR_SHEET_ID";      // Copied from your Google Sheet URL
   var COLLEGE_EMAIL    = "your@college.edu";   // Optional secondary filter
   ```

> [!WARNING]
> Never commit `config.gs` to GitHub. The included `.gitignore` file is configured to block it automatically. Make sure your secrets stay secure! Refer to [SECURITY.md](file:///c:/Users/rihan/Downloads/Smart%20Email%20Classifier%20&%20Automation%20System/SECURITY.md) for more details.

### Step 2: Initialize Google Apps Script
1. Navigate to [Google Apps Script Dashboard](https://script.google.com).
2. Click **New Project** and rename it (e.g., `Smart Email Classifier & Automation`).
3. Create two files in the online editor matching this repository's layout:
   - `Code.gs` (paste all contents from [Code.gs](file:///c:/Users/rihan/Downloads/Smart%20Email%20Classifier%20&%20Automation%20System/Code.gs))
   - `config.gs` (paste your filled configuration code)
4. Click **Save** 💾.

### Step 3: Run Setup & Verification
1. In the Apps Script toolbar dropdown, select the function `setupSheets` and click **Run**.
   * *Google will prompt you for authorization permissions. Approve them to allow the script to write to your Sheet.*
2. Select the function `testEverything` and click **Run**.
   * *Verify your Telegram client — you should instantly receive a beautiful test confirmation message!*
   * *Check your Google Sheet — verify that all tabs have been successfully initialized with header rows.*

### Step 4: Automate (Activate Triggers)
1. Select the function `setupTriggers` and click **Run**.
2. This creates two robust automated cron schedules on Google's cloud servers:
   - `runEmailAutomation` (runs every **15 minutes** to poll and classify Gmail inboxes)
   - `runDailyDigest` (runs every morning at **8:00 AM** to compile calendar events and email summaries)

---

## 🛡️ Security Best Practices
* **Secret Management:** Keep `config.gs` completely decoupled. By utilizing `.gitignore` and keeping logic inside `Code.gs` independent of hardcoded secrets, your codebase remains entirely safe for open-source sharing.
* **Minimal Scope:** The system uses standard built-in services (`GmailApp`, `SpreadsheetApp`, `CalendarApp`, `UrlFetchApp`) that do not require external authorization tokens or third-party credential passing.
* **Leak Recovery:** If your Telegram bot token ever accidentally leaks, immediately send `/revoke` to [@BotFather](https://t.me/BotFather) on Telegram to invalidate it, and generate a new token.

---

*Developed and Maintained by Rihan — May 2026*
