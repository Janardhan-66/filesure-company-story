# FileSure — Company Story & MCA Filing Audit

A responsive web application built for the **FileSure Take-Home Assignment** that transforms raw, inconsistent MCA-style company filings JSON into a clear, 60-second visual and narrative story for CAs, lawyers, and business owners.

- **Live Demo:** [https://filesure-company-story-zeta.vercel.app](https://filesure-company-story-zeta.vercel.app)
- **Repository:** `https://github.com/YOUR_USERNAME/filesure-company-story`
- **AI Chat History:** Located in [`./ai-chats/`](./ai-chats/)

---

## What It Does

1. **60-Second Executive Story:** Translates raw filing events into a plain-English summary covering incorporation, capital raises, leadership transitions, and latest revenue/profit figures.
2. **Standardized Revenue & Profit Chart:** Converts mixed monetary units (`rupees`, `lakhs`, and `crores`) into a unified **₹ Lakhs** scale so multi-year growth can be compared accurately.
3. **Automated Data Hygiene & Anomaly Audit:** Surfaces every hidden discrepancy in the filings and documents how each issue was resolved.
4. **Year-by-Year Timeline:** Merges financial performance with board changes, share allotments, annual returns, and secured loans.
5. **Resilient Edge-Case Handling:** Safely handles empty inputs, malformed JSON syntax, and large payloads (250+ filings) with pagination and clear recovery actions.
6. **JSON Export:** One-click download for both the **Raw JSON** and the **Cleaned/Normalized JSON**.

---

## Hidden Data Problems Detected (`Tarangini Packaging Private Limited`)

The normalization engine (`src/utils/filingParser.js`) automatically flags and handles all **7 anomalies** planted in the dataset:

| # | Anomaly Type | Filing ID(s) | What Was Found | How It Was Handled |
| :- | :--- | :--- | :--- | :--- |
| **1** | **Duplicate Filing** | `S1081` | FY 2018-19 Accounts appeared twice with identical revenue (`214.7`) and profit (`18.2`). | Deduplicated into one canonical record and logged in the audit tab. |
| **2** | **Mixed Date Formats** | `S1081` | Used `DD/MM/YYYY` (`29/10/2019`) instead of ISO `YYYY-MM-DD` (`2019-10-29`). | Normalized all dates to ISO `YYYY-MM-DD` prior to chronological sorting. |
| **3** | **Inconsistent Currency Units** | `S1014`, `S1204` | FY 2016-17 reported in `rupees` (`18,40,000`), FY 2022-23 in `crores` (`6.38`), and other years in `lakhs`. | Standardized all monetary figures into **₹ Lakhs** for accurate charting and YoY comparison. |
| **4** | **Revised Financial Filing** | `S1166`, `S1171` | FY 2021-22 had an original filing (`S1166`: Rev `402.9L`) followed by a `Revised` filing (`S1171`: Rev `412.9L`). | Applied `S1171` as the active figure while preserving `S1166` as a superseded audit record. |
| **5** | **Loan Chronology Paradox** | `S1190`, `S1102` | Sample Bank loan (`₹1.2 Cr`) shows `Loan repaid` (`2019-06-30`) nearly 7 months *before* `Loan registered` (`2020-01-20`). | Flagged as a critical chronological filing error rather than silently hiding it. |
| **6** | **Missing Financial Year** | *FY 2020-21* | Zero annual accounts or annual returns were filed for FY 2020-21. | Explicitly preserved the gap in both the chart (`connectNulls={false}`) and the timeline. |
| **7** | **Suspected Unit Mislabeling** | `S1239` | FY 2023-24 reported `8.91 lakhs` revenue (`0.77 lakhs` profit)—an implausible 98.6% drop followed by a 126x rebound (`1124.6 lakhs`). | Flagged as a likely `crores` entry mislabeled as `lakhs`, with an interactive toggle to view raw (`₹8.91L`) vs. adjusted (`₹891L`) figures. |

---

## Project Architecture

```text
filesure-company-story/
├── ai-chats/                  # Unedited Markdown export of AI conversations used to build the project
├── public/                    # Static assets
├── src/
│   ├── data/
│   │   └── taranginiData.js   # Default company filings JSON payload
│   ├── utils/
│   │   └── filingParser.js    # Pure data normalization, deduplication, and anomaly-detection engine
│   ├── App.jsx                # Responsive UI, interactive Recharts visualization, and edge-case tester
│   ├── index.css              # Tailwind CSS v4 entry point
│   └── main.jsx               # React root mount
├── index.html
├── package.json
└── vite.config.js
```

### Design & Engineering Decisions
- **Separation of Concerns:** All JSON parsing, unit math, date normalization, and anomaly heuristics live inside `src/utils/filingParser.js` as pure functions, completely decoupled from React rendering in `src/App.jsx`.
- **Transparent Data Corrections:** Rather than silently mutating ambiguous numbers (such as `S1239`), the UI surfaces the exact anomaly and lets CAs/business owners toggle the correction on or off.
- **Mobile-First Layout:** Built with Tailwind CSS responsive grids, horizontally scrollable data tables, and stacked mobile cards.

---

## Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/filesure-company-story.git
cd filesure-company-story

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open `http://localhost:5173` in your browser.
