# 📈 Intraday Trading Journal Dashboard

A professional, full-featured trading journal built with React. Track daily P&L, analyze performance with charts, visualize trades on a calendar, generate reports, and export data — all stored locally in your browser.

---

## 🚀 Quick Start

```bash
# 1. Navigate into the project folder
cd intraday-trading-journal

# 2. Install dependencies
npm install

# 3. Start the development server
npm start
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Build for Production

```bash
npm run build
```

---

## 🗂 Project Structure

```
intraday-trading-journal/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Sidebar/          # Collapsible sidebar + mobile bottom nav
│   │   ├── Header/           # Top bar with balance, theme toggle, notifications
│   │   ├── DashboardCards/   # Stat cards (balance, P&L, win rate, etc.)
│   │   ├── TradeForm/        # Add trade form with validation
│   │   ├── TradeTable/       # Searchable, sortable trade history table
│   │   ├── CalendarView/     # GitHub-style trading calendar heatmap
│   │   ├── Charts/           # Line chart, bar chart, pie chart (Recharts)
│   │   ├── ReportsSummary/   # Summary cards for report sections
│   │   └── Loader/           # Loading spinner
│   ├── pages/
│   │   ├── Dashboard/        # Main overview page
│   │   ├── AddTrade/         # Trade entry + full history
│   │   ├── CalendarPage/     # Full calendar page with legend
│   │   ├── ReportsPage/      # Reports with period filter + export
│   │   └── Settings/         # Profile, capital, theme, data management
│   ├── context/
│   │   ├── TradeContext.js   # Global trade state (useReducer)
│   │   └── ThemeContext.js   # Dark/light mode context
│   ├── utils/
│   │   ├── calculations.js   # Stats, ROI, P&L calculations
│   │   ├── dateHelpers.js    # Date formatting & range helpers
│   │   └── storage.js        # localStorage wrapper
│   ├── styles/
│   │   └── global.css        # CSS variables, utility classes, layout
│   ├── App.js
│   └── index.js
└── package.json
```

---

## ✨ Features

### Dashboard
- Starting capital, current balance, net P&L, today's P&L
- Win rate with visual progress bar
- Best & worst trading day cards
- ROI percentage
- Cumulative P&L area chart
- Win/Loss pie chart
- Monthly bar chart
- Recent 10 trades table

### Add Trade
- Profit / Loss toggle
- Amount, date, symbol, trade type, strategy, notes, emotion
- Account overview sidebar
- Full sortable/searchable trade history

### Calendar View
- GitHub contribution-style heatmap
- Color intensity based on P&L amount (4 levels)
- Click any day to see detailed trade breakdown
- Month summary stats

### Reports & Analytics
- Period filters: 1 Week / 1 Month / 6 Months / 1 Year / All Time / Custom range
- Complete summary: profit, loss, net, win rate, best/worst day
- P&L timeline chart, win/loss pie, monthly bar chart
- **Export to CSV** (download trading history)
- **Export to PDF** (formatted report with tables)

### Settings
- Change display name
- Update starting capital (recalculates ROI live)
- Toggle dark/light mode
- Export full JSON backup
- Reset all data

### UI/UX
- Full dark mode (professional trading platform feel)
- Fully responsive: laptop → tablet → mobile
- Mobile bottom navigation bar
- Collapsible sidebar on tablet
- Glassmorphism cards with hover animations
- Syne (display) + DM Sans (body) + Space Mono (numbers) fonts

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 |
| State | Context API + useReducer |
| Charts | Recharts |
| Storage | localStorage |
| PDF Export | jsPDF + jspdf-autotable |
| Icons | Font Awesome 6 |
| Fonts | Google Fonts (Syne, DM Sans, Space Mono) |
| Styling | Pure CSS with CSS variables |

---

## 📱 Responsive Breakpoints

| Screen | Layout |
|---|---|
| `> 1024px` | Full sidebar + multi-column grid |
| `769px – 1024px` | Icon-only collapsed sidebar |
| `≤ 768px` | No sidebar, bottom mobile navigation |

---

## 💡 Tips

- All data is stored in **your browser's localStorage** — no account or internet needed
- Use **Settings → Export Backup** regularly to save a JSON copy of your data
- The calendar intensity colors scale automatically based on your trade amounts
- Emotion tracking helps identify psychological patterns in your trading
