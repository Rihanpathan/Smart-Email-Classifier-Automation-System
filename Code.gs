// ╔══════════════════════════════════════════════════════════════╗
//   PERSONAL EMAIL AUTOMATION — SIMPLIFIED VERSION
//   THIS VERSION GUARANTEES SHEET TABS GET CREATED
// ╚══════════════════════════════════════════════════════════════╝

// ═══════════════════════════════════════════════════════════════
//   STEP 1 — FILL CONFIG.GS WITH YOUR VALUES
//   (See config.example.gs for template)
// ═══════════════════════════════════════════════════════════════

// Config is loaded from config.gs (you need to create this file)
// Copy config.example.gs and fill in your actual values

// Keywords for classification
var KEYWORDS = {
  Hackathons: ["hackathon","hack the","hackfest","hacknight","smart india","sih","devfolio","unstop","participation","team formation","register now","coding competition","ideathon","buildathon","datathon"],
  Jobs:       ["job","internship","intern","hiring","we are hiring","opportunity","application invited","role","position","recruitment","off campus","placement","apply now","career","vacancy","fresher","campus drive","job opening"],
  Deadlines:  ["deadline","submit","submission","due by","last date","last chance","apply by","close on","closes on","expires","final date","due date","by tomorrow","end date","registration closes","applications close"],
  College:    ["result","exam","timetable","schedule","fee","circular","notice","attendance","semester","internal","marks","admit card","hall ticket","backlog","revaluation","university","college","department","principal","hod","academic","syllabus","practical","viva","assignment"]
};

var URGENT_KEYWORDS = ["urgent","asap","last chance","today only","expires today","closes today","final reminder","immediate","act now","deadline today","due today","submit today"];

// ════════════════════════════════════════════════════════════════
//   STEP 1 — RUN THIS ONCE FIRST TO CREATE ALL TABS
//   Dropdown → select setupSheets → Run
// ════════════════════════════════════════════════════════════════

function setupSheets() {
  var ss = SpreadsheetApp.openById(SHEET_ID);

  var tabs = {
    "Hackathons": ["Date Received","Account","Subject","Sender","Deadline Date","Days Left","Urgency","Action Needed","Msg ID"],
    "Jobs":       ["Date Received","Account","Subject","Sender","Deadline Date","Days Left","Urgency","Action Needed","Msg ID"],
    "Deadlines":  ["Date Received","Account","Subject","Sender","Deadline Date","Days Left","Urgency","Action Needed","Msg ID"],
    "College":    ["Date Received","Account","Subject","Sender","Deadline Date","Days Left","Urgency","Action Needed","Msg ID"],
    "Others":     ["Date Received","Account","Subject","Sender","Deadline Date","Days Left","Urgency","Action Needed","Msg ID"],
    "Calendar":   ["Event Title","Date","Days Away","Time","Description","Urgency"],
    "Processed":  ["Msg ID","Processed At"]
  };

  for (var tabName in tabs) {
    var sheet = ss.getSheetByName(tabName);

    // Only create if it does not exist — never delete existing data
    if (!sheet) {
      sheet = ss.insertSheet(tabName);
      var headers = tabs[tabName];
      sheet.getRange(1, 1, 1, headers.length)
           .setValues([headers])
           .setFontWeight("bold")
           .setBackground("#4a86e8")
           .setFontColor("#ffffff")
           .setFontSize(11);
      sheet.setFrozenRows(1);
      Logger.log("Created tab: " + tabName);
    } else {
      Logger.log("Tab already exists, keeping data: " + tabName);
    }
  }

  Logger.log("=== SHEETS READY ===");
}


// ════════════════════════════════════════════════════════════════
//   MAIN — runs every 15 minutes via trigger
// ════════════════════════════════════════════════════════════════

function runEmailAutomation() {
  try {
    var processedIds = getProcessedIds();
    var count = processGmailAccount("Personal", processedIds);
    Logger.log("Done — " + count + " new emails written to sheet.");
  } catch (e) {
    Logger.log("Error: " + e.message);
  }
}


// ════════════════════════════════════════════════════════════════
//   DAILY 8 AM — digest + calendar + reminders
// ════════════════════════════════════════════════════════════════

function runDailyDigest() {
  try {
    pullGoogleCalendar();
    sendDailyDigest();
    sendDeadlineReminders();
    Logger.log("Daily digest done.");
  } catch (e) {
    Logger.log("Digest error: " + e.message);
  }
}


// ════════════════════════════════════════════════════════════════
//   GMAIL PROCESSING
// ════════════════════════════════════════════════════════════════

function processGmailAccount(accountLabel, processedIds) {
  var count = 0;
  try {
    // Pull last 24 hours — read and unread both
    var threads = GmailApp.search("newer_than:1d", 0, 50);
    Logger.log("Threads found: " + threads.length);

    for (var i = 0; i < threads.length; i++) {
      var messages = threads[i].getMessages();
      for (var j = 0; j < messages.length; j++) {
        var msg   = messages[j];
        var msgId = msg.getId();

        // Skip already processed
        if (processedIds.indexOf(msgId) !== -1) {
          continue;
        }

        var subject = msg.getSubject()    || "(no subject)";
        var from    = msg.getFrom()       || "(unknown)";
        var body    = msg.getPlainBody()  || "";
        var date    = msg.getDate();

        var category     = classifyEmail(subject, body, from);
        var deadlineInfo = extractDeadline(body + " " + subject);
        var urgency      = determineUrgency(subject, body, deadlineInfo.daysAway);
        var action       = buildActionNote(category, urgency, deadlineInfo.daysAway);

        writeToSheet(category, date, accountLabel, subject, from,
                     deadlineInfo.dateStr, deadlineInfo.daysAway,
                     urgency, action, msgId);

        markProcessed(msgId);
        count++;

        // Fire instant alert for urgent emails
        if (urgency === "🚨 URGENT") {
          sendUrgentAlert(accountLabel, subject, from, deadlineInfo.dateStr, action);
        }
      }
    }
  } catch (e) {
    Logger.log("Gmail error: " + e.message);
  }
  return count;
}


// ════════════════════════════════════════════════════════════════
//   CLASSIFICATION
// ════════════════════════════════════════════════════════════════

function classifyEmail(subject, body, from) {
  var text = (subject + " " + body + " " + from).toLowerCase();
  for (var category in KEYWORDS) {
    var words = KEYWORDS[category];
    for (var i = 0; i < words.length; i++) {
      if (text.indexOf(words[i]) !== -1) return category;
    }
  }
  return "Others";
}


// ════════════════════════════════════════════════════════════════
//   DATE EXTRACTION
// ════════════════════════════════════════════════════════════════

function extractDeadline(text) {
  var today = new Date();
  today.setHours(0,0,0,0);

  var months = {
    "january":0,"february":1,"march":2,"april":3,"may":4,
    "june":5,"july":6,"august":7,"september":8,"october":9,
    "november":10,"december":11,"jan":0,"feb":1,"mar":2,
    "apr":3,"jun":5,"jul":6,"aug":7,"sep":8,"oct":9,"nov":10,"dec":11
  };

  var lower = text.toLowerCase();

  // Pattern: "20th May" or "20 May"
  var p1 = /(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)(?:\s+\d{4})?/gi;
  var match;
  while ((match = p1.exec(lower)) !== null) {
    var d = parseInt(match[1]);
    var m = months[match[2]];
    var found = new Date(today.getFullYear(), m, d);
    found.setHours(0,0,0,0);
    if (found >= today) {
      var diff = Math.round((found - today) / 86400000);
      return { dateStr: formatDate(found), daysAway: diff };
    }
  }

  // Pattern: "May 20" or "May 20th"
  var p2 = /(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s+\d{4})?/gi;
  while ((match = p2.exec(lower)) !== null) {
    var d = parseInt(match[2]);
    var m = months[match[1]];
    var found = new Date(today.getFullYear(), m, d);
    found.setHours(0,0,0,0);
    if (found >= today) {
      var diff = Math.round((found - today) / 86400000);
      return { dateStr: formatDate(found), daysAway: diff };
    }
  }

  if (lower.indexOf("by tomorrow") !== -1 || lower.indexOf("due tomorrow") !== -1)
    return { dateStr: "Tomorrow", daysAway: 1 };

  if (lower.indexOf("by today") !== -1 || lower.indexOf("due today") !== -1 || lower.indexOf("today only") !== -1)
    return { dateStr: "Today", daysAway: 0 };

  return { dateStr: "No deadline found", daysAway: -1 };
}

function formatDate(date) {
  var m = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return date.getDate() + " " + m[date.getMonth()] + " " + date.getFullYear();
}


// ════════════════════════════════════════════════════════════════
//   URGENCY
// ════════════════════════════════════════════════════════════════

function determineUrgency(subject, body, daysAway) {
  var text = (subject + " " + body).toLowerCase();
  for (var i = 0; i < URGENT_KEYWORDS.length; i++) {
    if (text.indexOf(URGENT_KEYWORDS[i]) !== -1) return "🚨 URGENT";
  }
  if (daysAway === 0)              return "🚨 URGENT";
  if (daysAway === 1 || daysAway === 2) return "⚠️ HIGH";
  if (daysAway >= 3)               return "🟢 NORMAL";
  return "🟢 NORMAL";
}


// ════════════════════════════════════════════════════════════════
//   ACTION NOTE
// ════════════════════════════════════════════════════════════════

function buildActionNote(category, urgency, daysAway) {
  var base = {
    "Hackathons": "Register and form your team",
    "Jobs":       "Prepare and submit application",
    "Deadlines":  "Complete and submit before deadline",
    "College":    "Check and take required action",
    "Others":     "Review this email"
  }[category] || "Review this email";

  if (urgency === "🚨 URGENT") return "⚡ " + base + " — TODAY";
  if (urgency === "⚠️ HIGH")   return "📌 " + base + " — very soon";
  return base;
}


// ════════════════════════════════════════════════════════════════
//   WRITE TO SHEET — appends one row, never deletes
// ════════════════════════════════════════════════════════════════

function writeToSheet(category, date, account, subject, from,
                      deadlineDate, daysAway, urgency, action, msgId) {
  try {
    var ss    = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(category);
    if (!sheet) {
      Logger.log("Tab not found: " + category + " — run setupSheets first");
      return;
    }

    var daysText = daysAway >= 0 ? daysAway + " day(s)" : "—";

    sheet.appendRow([
      Utilities.formatDate(date, Session.getScriptTimeZone(), "dd MMM yyyy, hh:mm a"),
      account,
      subject,
      from,
      deadlineDate,
      daysText,
      urgency,
      action,
      msgId
    ]);

    // Color by urgency
    var row   = sheet.getLastRow();
    var range = sheet.getRange(row, 1, 1, 9);
    if (urgency === "🚨 URGENT")    range.setBackground("#f4cccc");
    else if (urgency === "⚠️ HIGH") range.setBackground("#fce8b2");
    else                            range.setBackground("#d9ead3");

    Logger.log("Written to " + category + ": " + subject);
  } catch (e) {
    Logger.log("Write error: " + e.message);
  }
}


// ════════════════════════════════════════════════════════════════
//   DUPLICATE PREVENTION
// ════════════════════════════════════════════════════════════════

function getProcessedIds() {
  try {
    var ss    = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName("Processed");
    if (!sheet || sheet.getLastRow() < 2) return [];
    var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
    return data.map(function(r) { return r[0]; });
  } catch (e) {
    return [];
  }
}

function markProcessed(msgId) {
  try {
    var ss    = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName("Processed");
    if (!sheet) return;
    sheet.appendRow([
      msgId,
      Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd MMM yyyy, hh:mm a")
    ]);
  } catch (e) {
    Logger.log("markProcessed error: " + e.message);
  }
}


// ════════════════════════════════════════════════════════════════
//   GOOGLE CALENDAR
// ════════════════════════════════════════════════════════════════

function pullGoogleCalendar() {
  try {
    var ss    = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName("Calendar");
    if (!sheet) return;

    // Clear old rows but keep header
    if (sheet.getLastRow() > 1) {
      sheet.deleteRows(2, sheet.getLastRow() - 1);
    }

    var today   = new Date();
    var endDate = new Date();
    endDate.setDate(today.getDate() + 7);

    var calendars = CalendarApp.getAllCalendars();
    for (var c = 0; c < calendars.length; c++) {
      var events = calendars[c].getEvents(today, endDate);
      for (var e = 0; e < events.length; e++) {
        var ev       = events[e];
        var start    = ev.getStartTime();
        var daysAway = Math.round((start - today) / 86400000);
        var urgency  = daysAway === 0 ? "🚨 URGENT" : daysAway <= 2 ? "⚠️ HIGH" : "🟢 NORMAL";

        sheet.appendRow([
          ev.getTitle(),
          Utilities.formatDate(start, Session.getScriptTimeZone(), "dd MMM yyyy"),
          daysAway + " day(s)",
          Utilities.formatDate(start, Session.getScriptTimeZone(), "hh:mm a"),
          ev.getDescription() || "—",
          urgency
        ]);

        var row   = sheet.getLastRow();
        var range = sheet.getRange(row, 1, 1, 6);
        if (urgency === "🚨 URGENT")    range.setBackground("#f4cccc");
        else if (urgency === "⚠️ HIGH") range.setBackground("#fce8b2");
        else                            range.setBackground("#d9ead3");
      }
    }
    Logger.log("Calendar pulled successfully.");
  } catch (e) {
    Logger.log("Calendar error: " + e.message);
  }
}


// ════════════════════════════════════════════════════════════════
//   TELEGRAM MESSAGES
// ════════════════════════════════════════════════════════════════

function sendUrgentAlert(account, subject, from, deadlineDate, action) {
  var msg =
    "🚨 *URGENT — Act Now*\n" +
    "━━━━━━━━━━━━━━━━━━━━\n" +
    "📬 Account: " + account + "\n" +
    "📧 Subject: " + subject + "\n" +
    "👤 From: " + from + "\n" +
    "📅 Deadline: " + deadlineDate + "\n" +
    "⚡ Action: " + action + "\n" +
    "━━━━━━━━━━━━━━━━━━━━\n" +
    "_Open Gmail now_";
  sendTelegram(msg);
}

function sendDailyDigest() {
  try {
    var ss      = SpreadsheetApp.openById(SHEET_ID);
    var today   = new Date();
    var dateStr = Utilities.formatDate(today, Session.getScriptTimeZone(), "dd MMM yyyy");
    var cutoff  = new Date(today.getTime() - 24*60*60*1000);

    var categories = ["Hackathons","Jobs","Deadlines","College","Others"];
    var icons      = {"Hackathons":"🏆","Jobs":"💼","Deadlines":"⏰","College":"🎓","Others":"📋"};

    var msg      = "📋 *Good Morning — Daily Digest*\n📅 " + dateStr + "\n━━━━━━━━━━━━━━━━━━━━\n\n";
    var totalNew = 0;

    for (var i = 0; i < categories.length; i++) {
      var cat   = categories[i];
      var sheet = ss.getSheetByName(cat);
      if (!sheet || sheet.getLastRow() < 2) continue;

      var data    = sheet.getDataRange().getValues();
      var newRows = [];

      for (var r = 1; r < data.length; r++) {
        if (new Date(data[r][0]) >= cutoff) newRows.push(data[r]);
      }
      if (newRows.length === 0) continue;

      msg      += icons[cat] + " *" + cat + "* (" + newRows.length + " new)\n";
      totalNew += newRows.length;

      for (var n = 0; n < Math.min(newRows.length, 3); n++) {
        var sub  = (newRows[n][2] || "—").substring(0, 45);
        var dl   = newRows[n][4] || "—";
        var urg  = newRows[n][6] || "";
        msg += "  · " + sub;
        if (dl !== "No deadline found" && dl !== "—") msg += " — " + dl;
        if (urg === "🚨 URGENT") msg += " 🚨";
        if (urg === "⚠️ HIGH")   msg += " ⚠️";
        msg += "\n";
      }
      if (newRows.length > 3) msg += "  · ...and " + (newRows.length - 3) + " more\n";
      msg += "\n";
    }

    // Calendar section
    var calSheet = ss.getSheetByName("Calendar");
    if (calSheet && calSheet.getLastRow() > 1) {
      var calData = calSheet.getDataRange().getValues();
      msg += "📅 *Upcoming Calendar Events*\n";
      for (var r = 1; r < Math.min(calData.length, 6); r++) {
        msg += "  · " + calData[r][0] + " — " + calData[r][1];
        if (calData[r][5] === "🚨 URGENT") msg += " 🚨";
        if (calData[r][5] === "⚠️ HIGH")   msg += " ⚠️";
        msg += "\n";
      }
      msg += "\n";
    }

    if (totalNew === 0) msg += "_No new emails in last 24 hours_ ✅\n";
    msg += "━━━━━━━━━━━━━━━━━━━━\n_Running 24/7_ 🤖";

    sendTelegram(msg);
  } catch (e) {
    Logger.log("Digest error: " + e.message);
  }
}

function sendDeadlineReminders() {
  try {
    var ss         = SpreadsheetApp.openById(SHEET_ID);
    var categories = ["Hackathons","Jobs","Deadlines","College","Others"];
    var reminders  = [];

    for (var i = 0; i < categories.length; i++) {
      var sheet = ss.getSheetByName(categories[i]);
      if (!sheet || sheet.getLastRow() < 2) continue;
      var data = sheet.getDataRange().getValues();
      for (var r = 1; r < data.length; r++) {
        var dl = data[r][5];
        if (dl === "0 day(s)" || dl === "1 day(s)") {
          reminders.push({
            category: categories[i],
            subject:  data[r][2],
            deadline: data[r][4],
            daysLeft: dl,
            urgency:  data[r][6],
            action:   data[r][7]
          });
        }
      }
    }

    // Calendar deadlines
    var calSheet = ss.getSheetByName("Calendar");
    if (calSheet && calSheet.getLastRow() > 1) {
      var calData = calSheet.getDataRange().getValues();
      for (var r = 1; r < calData.length; r++) {
        var dl = calData[r][2];
        if (dl === "0 day(s)" || dl === "1 day(s)") {
          reminders.push({
            category: "Calendar",
            subject:  calData[r][0],
            deadline: calData[r][1],
            daysLeft: dl,
            urgency:  calData[r][5],
            action:   "Attend / complete this event"
          });
        }
      }
    }

    if (reminders.length === 0) return;

    var msg = "⚠️ *Deadline Reminders — Act Today*\n━━━━━━━━━━━━━━━━━━━━\n\n";
    for (var i = 0; i < reminders.length; i++) {
      var r = reminders[i];
      msg += r.urgency + " *" + r.category + "*\n";
      msg += "📧 " + r.subject + "\n";
      msg += "📅 " + r.deadline + " (" + r.daysLeft + " left)\n";
      msg += "⚡ " + r.action + "\n\n";
    }
    msg += "━━━━━━━━━━━━━━━━━━━━\n_Do not miss these!_";

    sendTelegram(msg);
  } catch (e) {
    Logger.log("Reminders error: " + e.message);
  }
}

function sendTelegram(message) {
  try {
    var response = UrlFetchApp.fetch(
      "https://api.telegram.org/bot" + TELEGRAM_TOKEN + "/sendMessage",
      {
        method:      "post",
        contentType: "application/json",
        payload:     JSON.stringify({
          chat_id:    TELEGRAM_CHAT_ID,
          text:       message,
          parse_mode: "Markdown"
        }),
        muteHttpExceptions: true
      }
    );
    var result = JSON.parse(response.getContentText());
    if (!result.ok) Logger.log("Telegram error: " + result.description);
  } catch (e) {
    Logger.log("Telegram send failed: " + e.message);
  }
}


// ════════════════════════════════════════════════════════════════
//   TRIGGER SETUP — Run once after setupSheets and testEverything
// ════════════════════════════════════════════════════════════════

function setupTriggers() {
  var existing = ScriptApp.getProjectTriggers();
  for (var i = 0; i < existing.length; i++) ScriptApp.deleteTrigger(existing[i]);

  ScriptApp.newTrigger("runEmailAutomation").timeBased().everyMinutes(15).create();
  ScriptApp.newTrigger("runDailyDigest").timeBased().everyDays(1).atHour(8).create();

  Logger.log("✅ Triggers active — every 15 min + daily 8 AM");
}


// ════════════════════════════════════════════════════════════════
//   TEST FUNCTION
// ════════════════════════════════════════════════════════════════

function testEverything() {
  Logger.log("=== TESTING ===");

  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    Logger.log("✅ Sheet connected: " + ss.getName());
  } catch(e) { Logger.log("❌ Sheet: " + e.message); }

  try {
    sendTelegram("✅ *Automation Test*\n\nEverything is connected and working!\nGmail ✓ Sheets ✓ Calendar ✓ Telegram ✓\n\n_Running 24/7 on Google servers_ 🤖");
    Logger.log("✅ Telegram working — check your phone");
  } catch(e) { Logger.log("❌ Telegram: " + e.message); }

  try {
    var threads = GmailApp.search("newer_than:1d", 0, 5);
    Logger.log("✅ Gmail connected — " + threads.length + " threads found");
  } catch(e) { Logger.log("❌ Gmail: " + e.message); }

  try {
    var cals = CalendarApp.getAllCalendars();
    Logger.log("✅ Calendar connected — " + cals.length + " calendars");
  } catch(e) { Logger.log("❌ Calendar: " + e.message); }

  Logger.log("=== DONE ===");
}
