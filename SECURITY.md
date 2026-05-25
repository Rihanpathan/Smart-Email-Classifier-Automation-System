# 🔒 Security & Privacy Guide

Important information about keeping your secrets safe.

---

## 🛡️ What's at Risk?

Your `config.gs` file contains:

| Secret | Risk | If Compromised |
|--------|------|----------------|
| `TELEGRAM_TOKEN` | 🔴 HIGH | Attacker can send messages as your bot |
| `TELEGRAM_CHAT_ID` | 🟡 MEDIUM | Attacker can send spam to your Telegram |
| `SHEET_ID` | 🟡 MEDIUM | Attacker can read/edit your email data |
| `COLLEGE_EMAIL` | 🟢 LOW | Just an email address |

---

## ✅ What We Do Right

### 1. `.gitignore` Protects You
```
config.gs              # ← Automatically blocked from GitHub
.env                   # ← Blocked
credentials.json       # ← Blocked
```

Even if you accidentally try to commit these, Git will **ignore them automatically**.

### 2. Only Share Safe Files

**SAFE to commit to GitHub:**
- ✅ `Code.gs` — Your automation logic
- ✅ `config.example.gs` — Template (no real secrets)
- ✅ `README.md` — Documentation
- ✅ `SETUP_GUIDE.md` — Instructions
- ✅ `.gitignore` — Protection file

**NEVER commit to GitHub:**
- ❌ `config.gs` — Contains real secrets
- ❌ `.env` — Environment variables
- ❌ `credentials.json` — OAuth tokens
- ❌ Any file with passwords or tokens

### 3. Google Apps Script is Private by Default

Your Google Apps Script project is:
- 🔒 **Private** (only accessible to you)
- 🔒 **Not shared** with anyone unless you explicitly share
- 🔒 **Not published** publicly

---

## ⚠️ Security Best Practices

### DO ✅

- ✅ Keep `config.gs` **ONLY on your computer**
- ✅ **Never share** `config.gs` via email/messaging
- ✅ **Share only** `Code.gs` and `config.example.gs` with others
- ✅ Use `.gitignore` to prevent accidental commits
- ✅ Review what you're committing before pushing to GitHub
- ✅ Use **different bots** for different projects if possible
- ✅ Regularly check who has access to your Google Sheet

### DON'T ❌

- ❌ Don't commit `config.gs` to GitHub (even privately)
- ❌ Don't share `TELEGRAM_TOKEN` in forums or Stack Overflow
- ❌ Don't post your `CHAT_ID` publicly
- ❌ Don't paste `SHEET_ID` in untrusted websites
- ❌ Don't email `config.gs` to anyone
- ❌ Don't paste code with secrets in Slack/Discord
- ❌ Don't leave sensitive data in public Google Docs

---

## 🚨 If Your Secrets Are Exposed

### Immediate Actions (5 minutes)

1. **Revoke Telegram Bot**
   - Open Telegram → @BotFather
   - Send `/revoke`
   - Select the bot you created
   - Send `/newbot` and create a new bot
   - Update `TELEGRAM_TOKEN` in `config.gs`

2. **Change Google Sheet Permissions**
   - Open your Google Sheet
   - Click **Share** (top right)
   - Remove any unwanted people
   - Change from "Anyone with link" to "Only me"

3. **Check Gmail**
   - Ensure no suspicious forwarding rules
   - Settings → Forwarding → Check forwarding address
   - Change password if you're concerned

### Long-term Protection

- 🔄 **Create new bots** for each major project
- 📋 **Rotate secrets** every 3-6 months
- 📊 **Use different Sheets** for different purposes
- 🔐 **Enable 2FA** on Google account
- 📱 **Use strong passwords** for Telegram

---

## 🔑 How to Share Your Project Safely

### ✅ Safe Way to Share

1. **Push to GitHub** (without `config.gs`)
   ```bash
   git add .
   git commit -m "Add email automation"
   git push origin main
   ```

2. **Share GitHub link** with others

3. **Tell them to:**
   - Clone your repo
   - Copy `config.example.gs` → `config.gs`
   - Fill in THEIR OWN secrets
   - Never commit their `config.gs`

### ❌ Unsafe Way to Share

- Don't send your entire folder via email
- Don't share your Google Apps Script project link
- Don't paste your `config.gs` anywhere

---

## 🔍 How GitHub & Secrets Work

### If You Accidentally Commit `config.gs`

Even if `config.gs` goes to GitHub, it's only visible if you:
- Make the repo **public**, AND
- Someone searches through your commit history, AND
- They find the specific commit

### If This Happens

1. **Remove from GitHub history** (hard):
   ```bash
   git filter-branch --tree-filter 'rm -f config.gs' HEAD
   git push origin main --force
   ```

2. **Easier: Create new secrets**
   - Generate new Telegram bot token
   - Update `config.gs`
   - Commit without secrets using .gitignore

3. **Best practice: Prevent it**
   - Never commit secrets
   - Use `.gitignore`
   - Review before pushing

---

## 🔐 Two-Factor Authentication

### Enable on Google Account (Recommended)

1. Go to [myaccount.google.com](https://myaccount.google.com)
2. Click **Security** (left sidebar)
3. Click **2-Step Verification**
4. Follow steps

This adds extra protection:
- Even if password is stolen, account is safe
- Google Apps Script access is tied to your account
- Telegram bot can't be accessed without 2FA approval

---

## 📋 Checklist Before Pushing to GitHub

Before you `git push`, verify:

- [ ] `config.gs` is in `.gitignore` ✅
- [ ] You haven't committed `config.gs` ✅
- [ ] `.env` is in `.gitignore` ✅
- [ ] Only safe files are in repo ✅
- [ ] No passwords in comments ✅
- [ ] No tokens in README ✅
- [ ] No email addresses in code (except examples) ✅

---

## 🆘 Emergency Protocol

**If you think your token/chat ID is compromised:**

1. **Immediately** → Revoke bot at @BotFather
2. **Within 5 mins** → Create new bot, update `config.gs`
3. **Within 1 hour** → Review Google Sheet access
4. **Within 24 hours** → Post about it if it's a security issue elsewhere

---

## ❓ FAQ

**Q: Is my Google Apps Script private?**
> Yes, unless you explicitly share it or publish it. Only you can see the code by default.

**Q: Can GitHub see my secrets even if they're in .gitignore?**
> No. `.gitignore` prevents them from ever being added to Git. They're never sent to GitHub.

**Q: What if I accidentally commit before .gitignore?**
> The file is cached in Git history. Use `git filter-branch` to remove, or create new secrets.

**Q: Can I use the same bot for multiple projects?**
> You can, but it's riskier. If one project is compromised, all are affected.

**Q: Is Telegram API secure?**
> Telegram uses encryption. Bot tokens should still be kept secret though.

**Q: Can someone reverse-engineer my Google Sheet ID?**
> Only if they have the ID. Even with it, they need sharing permissions. Keep ID secret.

---

## 📚 External Resources

- [Google Security Best Practices](https://support.google.com/accounts/answer/46237)
- [GitHub Secret Management](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [Telegram Bot Security](https://core.telegram.org/bots/api-security)
- [OWASP: Secrets Management](https://owasp.org/www-community/Secrets_Management)

---

## 🤝 Reporting Security Issues

If you find a security vulnerability in this project:

1. **Don't post it publicly**
2. **Email privately** (if applicable)
3. **Describe the issue** clearly
4. **Give time to fix** before disclosure

---

**Stay safe. Protect your secrets.** 🔒
