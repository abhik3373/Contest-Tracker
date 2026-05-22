# 🏆 Contest Tracker

A full-stack competitive programming contest tracker built with **Next.js 15**, **Clerk**, **MongoDB**, and **Tailwind CSS**.

---

## ✨ Features

| Feature | Status |
|---|---|
| Contest listing (Upcoming / Finished / Bookmarks) | ✅ |
| Live contest detection + countdown | ✅ |
| Platform filter (Codeforces, LeetCode, CodeChef) | ✅ |
| **Search bar** (filter by name/platform) | ✅ NEW |
| **This-week banner** (contests in next 7 days) | ✅ NEW |
| Clerk authentication | ✅ |
| Bookmark system | ✅ |
| Email reminders (manual + auto via cron) | ✅ |
| **Web Push Notifications** (browser push, no Firebase) | ✅ NEW |
| Solution links fetcher | ✅ |
| User participation tracking + Mark as Participated | ✅ |
| Analytics dashboard (charts + streaks) | ✅ |
| **GitHub-style participation heatmap** | ✅ NEW |
| **Leaderboard** (All-time / Monthly / Weekly) | ✅ NEW |
| PWA support (manifest, service worker, offline) | ✅ |

---

## 🚀 Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
# Fill in all values (see below)
```

### 3. Generate VAPID keys for Web Push
```bash
npx web-push generate-vapid-keys
# Paste the output into .env.local
```

### 4. Run locally
```bash
npm run dev
```

---

## 🔑 Environment Variables

See `.env.example` for all required variables.

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `MONGODB_URI` | MongoDB connection string |
| `CLIST_API_KEY` | CLIST.by API key |
| `GMAIL_USER` | Gmail address for reminders |
| `GMAIL_PASS` | Gmail App Password |
| `VAPID_PUBLIC_KEY` | VAPID public key (Web Push) |
| `VAPID_PRIVATE_KEY` | VAPID private key (Web Push) |
| `NEXT_PUBLIC_BASE_URL` | App base URL |

---

## 📡 Cron Jobs (Vercel)

Add these to `vercel.json`:
```json
{
  "crons": [
    { "path": "/api/master-cron", "schedule": "0 * * * *" }
  ]
}
```

The master cron:
- Sends **email reminders** (1hr before / 6am day-of)
- Sends **push notifications** (1hr before contest start)

---

## 📂 Project Structure

```
src/
├── app/
│   ├── page.js                  # Main contests page (search, week banner)
│   ├── analytics/page.js        # Analytics + heatmap
│   ├── leaderboard/page.js      # Global leaderboard  ← NEW
│   ├── dashboard/page.js        # Personal dashboard
│   ├── components/
│   │   ├── Navbar.js            # Updated with all routes
│   │   ├── ContestCard.jsx
│   │   ├── FinishedContestCard.jsx
│   │   └── PushNotificationToggle.jsx  ← NEW
│   └── api/
│       ├── leaderboard/         ← NEW
│       ├── subscribe-push/      ← NEW
│       ├── unsubscribe-push/    ← NEW
│       ├── send-push-reminders/ ← NEW
│       └── push-vapid-key/      ← NEW
├── models/
│   └── PushSubscription.js      ← NEW
public/
└── sw.js                        # Updated with push handlers
```
