# Budget 2027 Planner

Free, static budget-planning tools for 2027, built for a US audience. All calculations run in the browser — no sign-up, no tracking, no backend, no database, no paid APIs.

**Live site (once deployed):** https://aatir125.github.io/budget-2027-planner/

## Tools (7)

1. **50/30/20 Budget Calculator** (`budget-50-30-20-calculator.html`) — splits monthly take-home pay into needs (50%), wants (30%), and savings (20%), with dollar amounts.
2. **Monthly Budget Planner** (`monthly-budget-planner.html`) — income minus itemised expenses; shows what's left and the savings rate. Expenses are editable and addable.
3. **Emergency Fund Calculator** (`emergency-fund-calculator.html`) — monthly essential expenses × 3 and × 6 months, plus a $1,000 starter target and months to reach each goal at a given monthly saving.
4. **52-Week Savings Challenge** (`savings-challenge-52-week.html`) — classic $1–$52 increasing challenge (total $1,378) or a custom fixed weekly amount. Check off weeks; progress is saved in localStorage on the user's device.
5. **Debt-Free Date Calculator** (`debt-free-date-calculator.html`) — snowball method: debts (balance, APR, minimum) plus an extra monthly payment; shows payoff order, total interest, and the debt-free date.
6. **Savings Goal Calculator** (`savings-goal-calculator.html`) — monthly amount needed to reach a goal by a date, with an optional compound-interest calculation (user-entered rate).
7. **Christmas Gift Budget Planner** (`christmas-gift-budget-planner.html`) — total budget split between people by per-person weights, with planned vs. spent tracking and remaining budget.

Every tool page includes a how-it-works/formula section, a worked example with real numbers, and a short FAQ. All money pages carry an "educational only, not financial advice" note — these tools do arithmetic, not advice.

## Files

- `index.html` — home page with a card for each tool
- `styles.css` — shared styles (system fonts, responsive, mobile-friendly)
- `tools.js` — shared logic as pure functions, UMD export (works in the browser and under Node)
- `test.js` — Node tests for the core math (not part of the deployed site)
- `sitemap.xml` — every page under the base URL
- `README.md` — this file

## Tests

Run the math tests with Node (no dependencies):

```bash
node test.js
```

25 tests, covering the 50/30/20 split ($4,000 → $2,000/$1,200/$800), the 52-week classic total ($1,378), the emergency fund ($2,500/mo essentials × 3 = $7,500), the savings goal ($1,200 in 12 months = $100/mo), snowball payoff order and timelines, and gift-budget weight splits.

## How to deploy to GitHub Pages

1. Create a public GitHub repo named `budget-2027-planner` (user: `aatir125`).
2. Upload the contents of this folder **except `test.js`** (index.html, styles.css, the 7 tool pages, tools.js, README.md, sitemap.xml) to the repo root.
3. In the repo, go to **Settings → Pages**, set the source to **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. The site will be live at https://aatir125.github.io/budget-2027-planner/ within a few minutes.
5. (Optional) Submit `sitemap.xml` in Google Search Console once the site is live.
