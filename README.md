# Pocket — Student Budget Manager

**CTIS 255 Frontend Web Technologies — Group Project**

Pocket is a client-side student budget management web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript** (no external frameworks, bundlers, or chart libraries). It enables students to track monthly income and expenses, set per-month spending limits with real-time warnings, filter and manage transaction history, inspect annual financial reports with custom DOM/SVG charts, and export or restore validated JSON backups.

---

## Table of Contents

- [Project Structure](#project-structure)
- [Features Overview](#features-overview)
- [Getting Started](#getting-started)
- [Architecture & Codebase Guide](#architecture--codebase-guide)
  - [Module Loading & Global Namespaces](#module-loading--global-namespaces)
  - [`index.html` — Markup & Views](#indexhtml--markup--views)
  - [`styles.css` — Styling & Responsive Layout](#stylescss--styling--responsive-layout)
  - [`js/data.js` (`window.PocketData`)](#jsdatajs-windowpocketdata)
  - [`js/storage.js` (`window.PocketStorage`)](#jsstoragejs-windowpocketstorage)
  - [`js/charts.js` (`window.PocketCharts`)](#jschartsjs-windowpocketcharts)
  - [`js/app.js` — Application Controller & State](#jsappjs--application-controller--state)
- [Data Schema (`localStorage` & JSON Backup)](#data-schema-localstorage--json-backup)
- [Built-in Sample Dataset](#built-in-sample-dataset)

---

## Project Structure

```text
CTIS255_Project/
├── index.html                  # Single-page shell: header, navigation, 5 tab views, and 2 modals
├── styles.css                  # Design tokens (CSS custom properties), Grid/Flexbox layouts, breakpoints
├── js/
│   ├── data.js                 # Categories, formatting, validation, aggregations, sample data generator
│   ├── storage.js              # localStorage persistence, JSON export download, FileReader import validation
│   ├── charts.js               # Pure DOM & inline SVG visualizations (progress bars, bar chart, donut chart)
│   └── app.js                  # Application state, DOM caching, rendering pipeline, and event bindings
├── sample-data.json            # Pre-exported 23-month sample JSON backup (Jan 2025 – Nov 2026)
├── CTIS 255_Project_26.pdf     # Course project specification document
├── CTIS255-Project-Demo.mp4    # Project demonstration video
└── README.md                   # Codebase documentation
```

---

## Features Overview

1. **Monthly Overview (`#view-overview`)**
   - Displays **Remaining balance**, **Total income**, and **Total expenses** KPI cards for the selected month.
   - **Monthly budget** planner: set, update, or remove a monthly spending limit with a progress bar and status badges:
     - `On track` (< 80% used)
     - `Near limit` (≥ 80% and ≤ 100% used)
     - `Over budget` (> 100% used, displaying an inline warning banner with the overage amount)
   - **Spending breakdown**: horizontal category progress bars sorted from highest to lowest spend.

2. **Transaction History (`#view-history`)**
   - Search transactions by description (case-insensitive substring match with clear button).
   - Filter by **Type** (`All types`, `Income`, `Expense`), **Category**, and **Month** (synced with the header month picker, or `All months`).
   - Sort by **Newest first** (`date-desc`), **Oldest first** (`date-asc`), **Highest amount** (`amount-desc`), or **Lowest amount** (`amount-asc`).
   - Inline **Edit** and **Delete** actions (with confirmation modal before deletion).

3. **Annual Reports (`#view-reports`)**
   - Year selector in the header (`#report-year-select`).
   - Annual KPI cards (**Annual net balance**, **Total annual income**, **Total annual expenses**) plus **Average monthly expenses** (annual expenses ÷ 12) and **Highest spending month**.
   - **Monthly income & expenses** vertical grouped bar chart with hover/keyboard-focus tooltips (`tabIndex = 0`) and accessible `aria-label` summaries.
   - **Annual expense distribution** SVG donut chart with color-coded category legend.
   - **Monthly income, expenses & net balance** 12-month summary table with an annual totals footer.

4. **Import & Export (`#view-import-export`)**
   - **Export**: downloads a formatted `pocket-backup-YYYY-MM-DD.json` file containing all transactions and budgets.
   - **Import**: reads a `.json` file (up to 5 MB), validates every transaction and budget entry via `PocketData.validateBackupPayload`, shows a pre-restore summary (transaction count, budget count, date range), and requires confirmation before replacing existing browser data.
   - **Restore sample data**: resets the app to the built-in 24-month dataset (`2025–2026`).

5. **Add / Edit Transaction Modal (`#transaction-modal`)**
   - Toggle between **Expense** and **Income**, which dynamically updates the available category options.
   - Client-side field validation with inline error messages.
   - Non-blocking toast notifications (`#toast-region`) for user feedback.

---

## Getting Started

Because Pocket uses plain `<script>` tags loaded via `window` namespaces (no ES modules or build step required), you can run it directly in any modern browser:

1. **Open directly**: double-click `index.html` or open it in your browser.
2. **Or serve locally** (recommended for consistent browser behavior):
   ```bash
   # Using Python 3
   python -m http.server 8000

   # Or using VS Code Live Server
   ```
   Then visit `http://localhost:8000`.

On first launch (when `localStorage` has no saved state under `pocket_budget_manager_v1`), Pocket automatically seeds the 24-month sample dataset and defaults to the current month.

---

## Architecture & Codebase Guide

### Module Loading & Global Namespaces

Scripts are loaded sequentially at the bottom of `index.html` and wrapped in Immediately Invoked Function Expressions (`(function (global) { "use strict"; ... })(window);`) to avoid polluting the global scope beyond three explicit namespaces:

```text
js/data.js     ──▶  window.PocketData     (pure logic, constants, validation, summaries)
js/storage.js  ──▶  window.PocketStorage  (uses PocketData; handles localStorage & FileReader/Blob)
js/charts.js   ──▶  window.PocketCharts   (uses PocketData; renders DOM/SVG charts)
js/app.js      ──▶  App controller        (reads PocketData, PocketStorage, PocketCharts)
```

---

### `index.html` — Markup & Views

- **Header (`.page-header`)**: Dynamic eyebrow/title/subtitle updated per tab, plus context-aware period controls (`#month-picker-control` popover for Overview/History, `#year-picker-control` dropdown for Reports).
- **Navigation (`.main-nav`)**: Tab buttons with `data-tab` attributes (`overview`, `history`, `reports`, `import-export`, `about`) and the primary `#open-add-modal-btn` trigger.
- **Tab Panels (`.tab-view`)**: Five `<section role="tabpanel">` containers toggled via `.is-active` and the `hidden` attribute.
- **Modals**: `#transaction-modal` (create/edit form) and `#confirm-modal` (reusable destructive/reset confirmation dialog).

---

### `styles.css` — Styling & Responsive Layout

- **Design Tokens (`:root`)**: Defines palette variables (`--bg-page`, `--bg-surface`, `--bg-featured`, `--accent-green`, `--accent-expense`, `--accent-warning`), radii, shadows, and typography (`--font-display` serif headings and `--font-sans` system UI body).
- **Responsive Breakpoints**:
  - `<= 900px`: Collapses split panels (`.overview-split`, `.reports-charts-grid`, `.import-export-grid`, `.team-grid`) to single-column grids; converts `.filter-grid` to 2 columns.
  - `<= 720px`: Stacks `.page-header`, `.main-nav`, KPI/highlight grids, and `.donut-layout`; tightens bar chart spacing.
  - `<= 560px`: Single-column `.filter-grid` and `.form-row-2`; transforms the Transaction History table (`.tx-table:not(.report-table)`) into stacked mobile cards by hiding `thead` and setting rows/cells to `display: block`.

---

### `js/data.js` (`window.PocketData`)

Pure data, validation, and financial calculation module with no DOM dependencies:

- **Categories & Colors**:
  - `INCOME_CATEGORIES`: `Scholarship`, `Family Support`, `Part-time Job`, `Other income`
  - `EXPENSE_CATEGORIES`: `Food`, `Transportation`, `Education`, `Entertainment`, `Housing`, `Health`, `Other expense`
  - `getCategoryColor(category)` maps each expense category to a hex color for breakdowns and SVG slices.
- **Formatting & Dates**:
  - `roundMoney(num)` uses `Number.EPSILON` rounding to 2 decimal places to mitigate floating-point drift.
  - `formatCurrency(amount)` formats numbers with `en-US` grouping and leading `-$` for negatives.
  - `isValidIsoDate(dateStr)` validates `YYYY-MM-DD` strings (years `2000–2100`) using `Date.UTC` calendar round-tripping.
- **Validation**:
  - `validateTransactionInput(input)`: enforces `income` or `expense`, numeric amount `> 0` and `<= 1,000,000`, valid category for the chosen type, valid ISO date, and non-empty description (`<= 120` chars).
  - `validateBudgetLimit(rawLimit)`: enforces numeric limit `> 0` and `<= 1,000,000`.
  - `validateBackupPayload(payload)`: validates backup object structure, normalizes all transactions (regenerating duplicate/missing IDs via `generateId()`), and validates `YYYY-MM` budget keys and limits.
- **Aggregations & Queries**:
  - `calculateMonthlySummary(transactions, monthKey)` -> `{ totalIncome, totalExpenses, netBalance, incomeCount, expenseCount, categoryBreakdown }`
  - `calculateAnnualSummary(transactions, year)` -> `{ year, totalIncome, totalExpenses, netBalance, averageMonthlyExpenses, highestSpendingMonth, monthlyBreakdown, categoryBreakdown }`
  - `filterAndSortTransactions(transactions, filters)` -> filters by month, type, category, description search, and sorts.
  - `createSampleData()` -> generates 24 months of student transactions and monthly budgets for `2025` and `2026`.

---

### `js/storage.js` (`window.PocketStorage`)

Handles browser persistence and file I/O:

- **`STORAGE_KEY`**: `"pocket_budget_manager_v1"`
- **`MAX_IMPORT_BYTES`**: `5 * 1024 * 1024` (5 MB)
- **`loadAppState()`**: Reads `localStorage`; if absent, invalid, or corrupted, falls back to `PocketData.createSampleData()` and saves it.
- **`saveAppState(data)`**: Serializes `{ transactions, budgets }` to `localStorage`.
- **`exportBackupJSON(data)`**: Builds a `Blob`, creates an object URL, and triggers a download named `pocket-backup-YYYY-MM-DD.json`.
- **`readAndValidateBackupFile(file)`**: Returns a `Promise` that checks file presence/size, reads text with `FileReader`, parses JSON, and runs `PocketData.validateBackupPayload()`.

---

### `js/charts.js` (`window.PocketCharts`)

Renders visualizations using safe DOM APIs (`createElement`, `createElementNS`, `textContent` — no `innerHTML`):

- **`renderSpendingBreakdown(container, breakdown)`**: Renders category rows with colored dots, currency totals, percentages, and proportional horizontal bars.
- **`renderMonthlyBarChart(container, scaleEl, monthlyBreakdown)`**: Computes max scale across all 12 months and builds paired income/expense vertical bars with accessible hover/focus tooltips.
- **`renderAnnualDonutChart(container, breakdown, totalExpenses)`**: Builds an inline SVG (`viewBox="0 0 168 168"`) using `<circle>` elements rotated `-90deg` with `stroke-dasharray` and `stroke-dashoffset` segments, paired with a detailed legend.

---

### `js/app.js` — Application Controller & State

Coordinates UI state, DOM updates, and user interactions inside a single IIFE:

- **`state`**: Holds `data` (`transactions`, `budgets`), `activeTab`, `selectedMonth`, `popoverYear`, `selectedYear`, `editingId`, `modalType`, `pendingImportData`, `confirmCallback`, and `historyFilters`.
- **`cacheDom()`**: Caches element references once during `init()`.
- **`saveAndRefresh()`**: Persists `state.data` via `PocketStorage.saveAppState()` and re-renders period selectors, Overview, History, and Reports together so all views stay synchronized.
- **Event Handling (`bindEvents()`)**: Manages tab switching, month popover navigation (and outside-click/`Escape` dismissal), budget form submission/removal, live history filtering/sorting, transaction modal CRUD, confirmation modal callbacks, and JSON import/export/sample-reset workflows.

---

## Data Schema (`localStorage` & JSON Backup)

Exported JSON files (and `sample-data.json`) follow this structure:

```json
{
  "app": "Pocket Student Budget Manager",
  "version": 1,
  "exportedAt": "2026-12-14T00:00:00.000Z",
  "transactions": [
    {
      "id": "sample-1",
      "type": "income",
      "amount": 450,
      "category": "Scholarship",
      "date": "2025-01-01",
      "description": "University Merit Scholarship"
    }
  ],
  "budgets": {
    "2025-01": 880,
    "2026-09": 780
  }
}
```

- **`transactions`**: Array of transaction objects (`id`, `type` = `"income" | "expense"`, `amount` > 0, `category`, `date` in `YYYY-MM-DD`, `description`).
- **`budgets`**: Map of `"YYYY-MM"` month keys to numeric monthly spending limits.

---

## Built-in Sample Dataset

Both `PocketData.createSampleData()` and `sample-data.json` provide 23 months of student financial activity across **2025** and **2026** (January 2025 through November 2026; December 2026 is intentionally left unpopulated), including recurring scholarships, family support, seasonal part-time shifts, dormitory housing, groceries, semester textbook peaks (February & September), entertainment, health expenses, and a deliberate budget overage in **September 2026** (`$780` limit) to demonstrate the over-budget warning state.
