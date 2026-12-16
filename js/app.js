/* ==========================================================================
   app.js — Application state, dynamic DOM rendering, and event handling
   ========================================================================== */

import * as Data from "./data.js";
import * as Storage from "./storage.js";
import * as Charts from "./charts.js";

let TAB_HEADER_COPY = {
  overview: {
    eyebrow: "A LITTLE PLANNING GOES A LONG WAY",
    title: "Make room for what matters.",
    subtitle: "Every dollar has a job. Stay on top of your student budget."
  },
  history: {
    eyebrow: "A LITTLE PLANNING GOES A LONG WAY",
    title: "Your money, transaction by transaction.",
    subtitle: "Search, filter, and manage your transactions."
  },
  reports: {
    eyebrow: "A LITTLE PLANNING GOES A LONG WAY",
    title: "A year in perspective.",
    subtitle: "See your monthly patterns and the bigger picture for your selected year."
  },
  "import-export": {
    eyebrow: "A LITTLE PLANNING GOES A LONG WAY",
    title: "Your data, in your hands.",
    subtitle: "Download a backup or restore your transactions and budgets."
  },
  about: {
    eyebrow: "A LITTLE PLANNING GOES A LONG WAY",
    title: "A little about Pocket.",
    subtitle: "The people behind this project and how we put it together."
  }
};

let now = new Date();
let defaultMonth = Data.buildMonthKey(now.getFullYear(), now.getMonth());

let state = {
  data: Storage.loadAppState(),
  activeTab: "overview",
  selectedMonth: defaultMonth,
  popoverYear: now.getFullYear(),
  selectedYear: now.getFullYear(),
  editingId: null,
  modalType: "expense",
  pendingImportData: null,
  confirmCallback: null,
  historyFilters: {
    search: "",
    type: "all",
    category: "all",
    month: defaultMonth,
    sortBy: "date-desc"
  }
};

let dom = {};

function cacheDom() {
  dom.pageEyebrow = document.getElementById("page-eyebrow");
  dom.pageTitle = document.getElementById("page-title");
  dom.pageSubtitle = document.getElementById("page-subtitle");

  dom.monthPickerControl = document.getElementById("month-picker-control");
  dom.yearPickerControl = document.getElementById("year-picker-control");
  dom.monthTriggerBtn = document.getElementById("month-trigger-btn");
  dom.monthTriggerText = document.getElementById("month-trigger-text");
  dom.monthPopover = document.getElementById("month-popover");
  dom.popoverPrevYear = document.getElementById("popover-prev-year");
  dom.popoverNextYear = document.getElementById("popover-next-year");
  dom.popoverYearLabel = document.getElementById("popover-year-label");
  dom.popoverMonthGrid = document.getElementById("popover-month-grid");
  dom.popoverThisMonthBtn = document.getElementById("popover-this-month-btn");
  dom.popoverCloseBtn = document.getElementById("popover-close-btn");
  dom.reportYearSelect = document.getElementById("report-year-select");

  dom.navTabs = Array.from(document.querySelectorAll(".nav-tab"));
  dom.tabViews = Array.from(document.querySelectorAll(".tab-view"));
  dom.openAddModalBtn = document.getElementById("open-add-modal-btn");
  dom.toastRegion = document.getElementById("toast-region");

  // Overview
  dom.overviewNetBalance = document.getElementById("overview-net-balance");
  dom.overviewTotalIncome = document.getElementById("overview-total-income");
  dom.overviewIncomeCount = document.getElementById("overview-income-count");
  dom.overviewTotalExpenses = document.getElementById("overview-total-expenses");
  dom.overviewExpenseCount = document.getElementById("overview-expense-count");
  dom.budgetStatusBadge = document.getElementById("budget-status-badge");
  dom.budgetSpentAmount = document.getElementById("budget-spent-amount");
  dom.budgetRemainingText = document.getElementById("budget-remaining-text");
  dom.budgetProgressTrack = document.getElementById("budget-progress-track");
  dom.budgetProgressFill = document.getElementById("budget-progress-fill");
  dom.budgetPercentText = document.getElementById("budget-percent-text");
  dom.budgetLimitDisplay = document.getElementById("budget-limit-display");
  dom.budgetWarningBanner = document.getElementById("budget-warning-banner");
  dom.budgetWarningText = document.getElementById("budget-warning-text");
  dom.budgetForm = document.getElementById("budget-form");
  dom.budgetLimitInput = document.getElementById("budget-limit-input");
  dom.removeBudgetBtn = document.getElementById("remove-budget-btn");
  dom.budgetError = document.getElementById("budget-error");
  dom.overviewBreakdownList = document.getElementById("overview-breakdown-list");

  // History
  dom.historyCountPill = document.getElementById("history-count-pill");
  dom.historySearchInput = document.getElementById("history-search-input");
  dom.historySearchClear = document.getElementById("history-search-clear");
  dom.historyTypeFilter = document.getElementById("history-type-filter");
  dom.historyCategoryFilter = document.getElementById("history-category-filter");
  dom.historyMonthFilter = document.getElementById("history-month-filter");
  dom.historySortSelect = document.getElementById("history-sort-select");
  dom.historyTableWrap = document.getElementById("history-table-wrap");
  dom.historyTableBody = document.getElementById("history-table-body");
  dom.historyEmptyState = document.getElementById("history-empty-state");

  // Reports
  dom.reportsNetBalance = document.getElementById("reports-net-balance");
  dom.reportsTotalIncome = document.getElementById("reports-total-income");
  dom.reportsTotalExpenses = document.getElementById("reports-total-expenses");
  dom.reportsAvgExpenses = document.getElementById("reports-avg-expenses");
  dom.reportsHighestMonth = document.getElementById("reports-highest-month");
  dom.reportsHighestMonthAmount = document.getElementById("reports-highest-month-amount");
  dom.reportsBarScale = document.getElementById("reports-bar-scale");
  dom.reportsBarChart = document.getElementById("reports-bar-chart");
  dom.reportsDonutContainer = document.getElementById("reports-donut-container");
  dom.reportsMonthlyTableBody = document.getElementById("reports-monthly-table-body");
  dom.reportsMonthlyTableFoot = document.getElementById("reports-monthly-table-foot");

  // Import & Export
  dom.exportJsonBtn = document.getElementById("export-json-btn");
  dom.importFileInput = document.getElementById("import-file-input");
  dom.importFileName = document.getElementById("import-file-name");
  dom.importFeedback = document.getElementById("import-feedback");
  dom.importPreviewCard = document.getElementById("import-preview-card");
  dom.importPreviewStats = document.getElementById("import-preview-stats");
  dom.confirmImportBtn = document.getElementById("confirm-import-btn");
  dom.cancelImportBtn = document.getElementById("cancel-import-btn");
  dom.resetSampleBtn = document.getElementById("reset-sample-btn");

  // Transaction Modal
  dom.txModal = document.getElementById("transaction-modal");
  dom.txModalTitle = document.getElementById("tx-modal-title");
  dom.txModalClose = document.getElementById("tx-modal-close");
  dom.txForm = document.getElementById("transaction-form");
  dom.typeBtnExpense = document.getElementById("type-btn-expense");
  dom.typeBtnIncome = document.getElementById("type-btn-income");
  dom.txAmount = document.getElementById("tx-amount");
  dom.txCategory = document.getElementById("tx-category");
  dom.txDate = document.getElementById("tx-date");
  dom.txDescription = document.getElementById("tx-description");
  dom.txSubmitBtn = document.getElementById("tx-submit-btn");
  dom.txCancelBtn = document.getElementById("tx-cancel-btn");
  dom.txAmountError = document.getElementById("tx-amount-error");
  dom.txCategoryError = document.getElementById("tx-category-error");
  dom.txDateError = document.getElementById("tx-date-error");
  dom.txDescriptionError = document.getElementById("tx-description-error");

  // Confirm Modal
  dom.confirmModal = document.getElementById("confirm-modal");
  dom.confirmModalEyebrow = document.getElementById("confirm-modal-eyebrow");
  dom.confirmModalTitle = document.getElementById("confirm-modal-title");
  dom.confirmModalMessage = document.getElementById("confirm-modal-message");
  dom.confirmModalClose = document.getElementById("confirm-modal-close");
  dom.confirmCancelBtn = document.getElementById("confirm-cancel-btn");
  dom.confirmAcceptBtn = document.getElementById("confirm-accept-btn");
}

function showToast(message, isError) {
  let toast = document.createElement("div");
  toast.className = "toast" + (isError ? " is-error" : "");
  toast.textContent = message;
  dom.toastRegion.appendChild(toast);

  setTimeout(function () {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, 3200);
}

function createSvgIcon(type) {
  let svgNS = "http://www.w3.org/2000/svg";
  let svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("fill", "none");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("aria-hidden", "true");

  let path = document.createElementNS(svgNS, "path");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.6");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");

  if (type === "edit") {
    path.setAttribute("d", "M13.8 3.6l2.6 2.6-9.5 9.5H4.3v-2.6l9.5-9.5z");
  } else {
    path.setAttribute("d", "M4.5 5.5h11M8 5.5V4h4v1.5M6.5 5.5l.6 10.5h5.8l.6-10.5");
  }

  svg.appendChild(path);
  return svg;
}

/* ========================================================================
   Tab & Period Controls
   ======================================================================== */

function switchTab(tabName) {
  state.activeTab = tabName;

  let copy = TAB_HEADER_COPY[tabName] || TAB_HEADER_COPY.overview;
  dom.pageEyebrow.textContent = copy.eyebrow;
  dom.pageTitle.textContent = copy.title;
  dom.pageSubtitle.textContent = copy.subtitle;

  dom.navTabs.forEach(function (btn) {
    let isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });

  dom.tabViews.forEach(function (panel) {
    let isTarget = panel.id === "view-" + tabName;
    panel.classList.toggle("is-active", isTarget);
    panel.hidden = !isTarget;
  });

  let showMonth = tabName === "overview" || tabName === "history";
  let showYear = tabName === "reports";
  dom.monthPickerControl.hidden = !showMonth;
  dom.yearPickerControl.hidden = !showYear;
  if (!showMonth) {
    closeMonthPopover();
  }
}

function renderPeriodSelectors() {
  dom.monthTriggerText.textContent = Data.formatMonthLabel(state.selectedMonth);
  renderMonthPopoverGrid();

  // Sync History Month Dropdown options
  let availableMonths = Data.getAvailableMonthKeys(state.data.transactions, state.selectedMonth);
  dom.historyMonthFilter.replaceChildren();

  let allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = "All months";
  dom.historyMonthFilter.appendChild(allOpt);

  availableMonths.forEach(function (ym) {
    let opt = document.createElement("option");
    opt.value = ym;
    opt.textContent = Data.formatMonthLabel(ym);
    dom.historyMonthFilter.appendChild(opt);
  });
  dom.historyMonthFilter.value = state.historyFilters.month;

  // Sync History Category Dropdown options
  let prevCat = state.historyFilters.category;
  dom.historyCategoryFilter.replaceChildren();
  let allCatOpt = document.createElement("option");
  allCatOpt.value = "all";
  allCatOpt.textContent = "All categories";
  dom.historyCategoryFilter.appendChild(allCatOpt);

  Data.ALL_CATEGORIES.forEach(function (cat) {
    let opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    dom.historyCategoryFilter.appendChild(opt);
  });
  dom.historyCategoryFilter.value = Data.ALL_CATEGORIES.includes(prevCat) ? prevCat : "all";

  // Sync Report Year Dropdown options
  let years = Data.getAvailableYears(state.data.transactions, state.selectedMonth);
  if (!years.includes(state.selectedYear)) {
    state.selectedYear = years[0];
  }
  dom.reportYearSelect.replaceChildren();
  years.forEach(function (yr) {
    let opt = document.createElement("option");
    opt.value = String(yr);
    opt.textContent = String(yr);
    dom.reportYearSelect.appendChild(opt);
  });
  dom.reportYearSelect.value = String(state.selectedYear);
}

function renderMonthPopoverGrid() {
  dom.popoverYearLabel.textContent = String(state.popoverYear);
  dom.popoverMonthGrid.replaceChildren();

  let parsedSelected = Data.parseMonthKey(state.selectedMonth);

  Data.SHORT_MONTH_NAMES.forEach(function (shortName, idx) {
    let btn = document.createElement("button");
    btn.type = "button";
    btn.className = "month-cell-btn";
    if (parsedSelected.year === state.popoverYear && parsedSelected.monthIndex === idx) {
      btn.classList.add("is-selected");
    }
    btn.textContent = shortName;
    btn.addEventListener("click", function () {
      selectMonth(Data.buildMonthKey(state.popoverYear, idx));
      closeMonthPopover();
    });
    dom.popoverMonthGrid.appendChild(btn);
  });
}

function openMonthPopover() {
  state.popoverYear = Data.parseMonthKey(state.selectedMonth).year;
  renderMonthPopoverGrid();
  dom.monthPopover.hidden = false;
  dom.monthTriggerBtn.setAttribute("aria-expanded", "true");
}

function closeMonthPopover() {
  dom.monthPopover.hidden = true;
  dom.monthTriggerBtn.setAttribute("aria-expanded", "false");
}

function selectMonth(monthKey) {
  state.selectedMonth = monthKey;
  state.historyFilters.month = monthKey;
  clearBudgetError();
  renderPeriodSelectors();
  renderOverview();
  renderHistory();
}

/* ========================================================================
   Overview Rendering (Dashboard & Monthly Budget)
   ======================================================================== */

function renderOverview() {
  let summary = Data.calculateMonthlySummary(state.data.transactions, state.selectedMonth);

  dom.overviewNetBalance.textContent = Data.formatCurrency(summary.netBalance);
  dom.overviewNetBalance.classList.toggle("is-negative", summary.netBalance < 0);

  dom.overviewTotalIncome.textContent = Data.formatCurrency(summary.totalIncome);
  dom.overviewIncomeCount.textContent =
    summary.incomeCount + " income " + (summary.incomeCount === 1 ? "transaction" : "transactions");

  dom.overviewTotalExpenses.textContent = Data.formatCurrency(summary.totalExpenses);
  dom.overviewExpenseCount.textContent =
    summary.expenseCount + " expense " + (summary.expenseCount === 1 ? "transaction" : "transactions");

  renderMonthlyBudgetCard(summary.totalExpenses);
  Charts.renderSpendingBreakdown(dom.overviewBreakdownList, summary.categoryBreakdown);
}

function renderMonthlyBudgetCard(spent) {
  let limit = state.data.budgets[state.selectedMonth];
  dom.budgetSpentAmount.textContent = Data.formatCurrency(spent);

  dom.budgetProgressFill.classList.remove("is-warn", "is-over");
  dom.budgetStatusBadge.classList.remove(
    "status-badge--neutral",
    "status-badge--ok",
    "status-badge--warn",
    "status-badge--over"
  );
  dom.budgetRemainingText.classList.remove("is-over");

  if (!limit || limit <= 0) {
    dom.budgetStatusBadge.textContent = "Not set";
    dom.budgetStatusBadge.classList.add("status-badge--neutral");
    dom.budgetRemainingText.textContent = "Set a limit to start planning";
    dom.budgetProgressFill.style.width = "0%";
    dom.budgetProgressTrack.setAttribute("aria-valuenow", "0");
    dom.budgetPercentText.textContent = "No budget yet";
    dom.budgetLimitDisplay.textContent = "";
    dom.budgetLimitInput.value = "";
    dom.removeBudgetBtn.hidden = true;
    dom.budgetWarningBanner.hidden = true;
    return;
  }

  let pct = (spent / limit) * 100;
  let clampedPct = Math.min(100, Math.max(0, pct));
  let diff = Data.roundMoney(limit - spent);

  dom.budgetProgressFill.style.width = clampedPct.toFixed(1) + "%";
  dom.budgetProgressTrack.setAttribute("aria-valuenow", String(Math.round(clampedPct)));
  dom.budgetPercentText.textContent = pct.toFixed(1) + "% used";
  dom.budgetLimitDisplay.textContent = "Limit: " + Data.formatCurrency(limit);
  dom.budgetLimitInput.value = limit.toFixed(2);
  dom.removeBudgetBtn.hidden = false;

  if (spent > limit) {
    let overAmount = Data.roundMoney(spent - limit);
    dom.budgetStatusBadge.textContent = "Over budget";
    dom.budgetStatusBadge.classList.add("status-badge--over");
    dom.budgetProgressFill.classList.add("is-over");
    dom.budgetRemainingText.textContent = Data.formatCurrency(overAmount) + " over budget";
    dom.budgetRemainingText.classList.add("is-over");
    dom.budgetWarningBanner.hidden = false;
    dom.budgetWarningText.textContent =
      "Warning: You have exceeded your monthly spending limit by " + Data.formatCurrency(overAmount) + ".";
  } else if (pct >= 80) {
    dom.budgetStatusBadge.textContent = "Near limit";
    dom.budgetStatusBadge.classList.add("status-badge--warn");
    dom.budgetProgressFill.classList.add("is-warn");
    dom.budgetRemainingText.textContent = Data.formatCurrency(diff) + " left to spend";
    dom.budgetWarningBanner.hidden = true;
  } else {
    dom.budgetStatusBadge.textContent = "On track";
    dom.budgetStatusBadge.classList.add("status-badge--ok");
    dom.budgetRemainingText.textContent = Data.formatCurrency(diff) + " left to spend";
    dom.budgetWarningBanner.hidden = true;
  }
}

function clearBudgetError() {
  dom.budgetError.hidden = true;
  dom.budgetError.textContent = "";
  dom.budgetLimitInput.classList.remove("is-invalid");
}

/* ========================================================================
   Transaction History Rendering
   ======================================================================== */

function renderHistory() {
  let filters = state.historyFilters;
  let scopeTransactions =
    filters.month === "all"
      ? state.data.transactions
      : state.data.transactions.filter(function (tx) {
          return tx.date.slice(0, 7) === filters.month;
        });

  let visibleTransactions = Data.filterAndSortTransactions(state.data.transactions, filters);
  dom.historyCountPill.textContent =
    visibleTransactions.length + " of " + scopeTransactions.length + " shown";

  dom.historySearchClear.hidden = !filters.search;
  dom.historyTableBody.replaceChildren();

  if (visibleTransactions.length === 0) {
    dom.historyTableWrap.hidden = true;
    dom.historyEmptyState.hidden = false;
    return;
  }

  dom.historyTableWrap.hidden = false;
  dom.historyEmptyState.hidden = true;

  let fragment = document.createDocumentFragment();
  visibleTransactions.forEach(function (tx) {
    let tr = document.createElement("tr");

    // Description + Category / Type badge
    let tdDesc = document.createElement("td");
    let descSpan = document.createElement("span");
    descSpan.className = "tx-desc";
    descSpan.textContent = tx.description;

    let metaSpan = document.createElement("span");
    metaSpan.className = "tx-meta";

    let catSpan = document.createElement("span");
    catSpan.textContent = tx.category;

    let badge = document.createElement("span");
    badge.className =
      "tx-type-badge " + (tx.type === "income" ? "tx-type-badge--income" : "tx-type-badge--expense");
    badge.textContent = tx.type === "income" ? "Income" : "Expense";

    metaSpan.appendChild(catSpan);
    metaSpan.appendChild(badge);
    tdDesc.appendChild(descSpan);
    tdDesc.appendChild(metaSpan);

    // Date
    let tdDate = document.createElement("td");
    tdDate.textContent = Data.formatDisplayDate(tx.date);

    // Amount
    let tdAmount = document.createElement("td");
    tdAmount.className = "col-amount";
    let amountSpan = document.createElement("span");
    amountSpan.className =
      "tx-amount " + (tx.type === "income" ? "tx-amount--income" : "tx-amount--expense");
    amountSpan.textContent =
      (tx.type === "income" ? "+" : "-") + Data.formatCurrency(tx.amount);
    tdAmount.appendChild(amountSpan);

    // Actions
    let tdActions = document.createElement("td");
    tdActions.className = "col-actions";
    let actionGroup = document.createElement("div");
    actionGroup.className = "action-icon-group";

    let editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-action-btn";
    editBtn.title = "Edit transaction";
    editBtn.setAttribute("aria-label", "Edit " + tx.description);
    editBtn.appendChild(createSvgIcon("edit"));
    editBtn.addEventListener("click", function () {
      openTransactionModal(tx);
    });

    let deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "icon-action-btn icon-action-btn--delete";
    deleteBtn.title = "Delete transaction";
    deleteBtn.setAttribute("aria-label", "Delete " + tx.description);
    deleteBtn.appendChild(createSvgIcon("delete"));
    deleteBtn.addEventListener("click", function () {
      requestDeleteTransaction(tx);
    });

    actionGroup.appendChild(editBtn);
    actionGroup.appendChild(deleteBtn);
    tdActions.appendChild(actionGroup);

    tr.appendChild(tdDesc);
    tr.appendChild(tdDate);
    tr.appendChild(tdAmount);
    tr.appendChild(tdActions);
    fragment.appendChild(tr);
  });

  dom.historyTableBody.appendChild(fragment);
}

/* ========================================================================
   Annual Reports Rendering
   ======================================================================== */

function renderReports() {
  let report = Data.calculateAnnualSummary(state.data.transactions, state.selectedYear);

  dom.reportsNetBalance.textContent = Data.formatCurrency(report.netBalance);
  dom.reportsNetBalance.classList.toggle("is-negative", report.netBalance < 0);
  dom.reportsTotalIncome.textContent = Data.formatCurrency(report.totalIncome);
  dom.reportsTotalExpenses.textContent = Data.formatCurrency(report.totalExpenses);
  dom.reportsAvgExpenses.textContent = Data.formatCurrency(report.averageMonthlyExpenses);

  if (report.highestSpendingMonth) {
    dom.reportsHighestMonth.textContent = report.highestSpendingMonth.monthName;
    dom.reportsHighestMonthAmount.textContent =
      Data.formatCurrency(report.highestSpendingMonth.expenses) + " in expenses";
  } else {
    dom.reportsHighestMonth.textContent = "No expenses yet";
    dom.reportsHighestMonthAmount.textContent = "Add expenses to see your busiest month.";
  }

  Charts.renderMonthlyBarChart(dom.reportsBarChart, dom.reportsBarScale, report.monthlyBreakdown);
  Charts.renderAnnualDonutChart(dom.reportsDonutContainer, report.categoryBreakdown, report.totalExpenses);
  renderAnnualTable(report);
}

function renderAnnualTable(report) {
  dom.reportsMonthlyTableBody.replaceChildren();
  dom.reportsMonthlyTableFoot.replaceChildren();

  let bodyFrag = document.createDocumentFragment();
  report.monthlyBreakdown.forEach(function (row) {
    let tr = document.createElement("tr");

    let tdMonth = document.createElement("td");
    tdMonth.textContent = row.monthName;

    let tdInc = document.createElement("td");
    tdInc.className = "col-amount tx-amount--income";
    tdInc.textContent = Data.formatCurrency(row.income);

    let tdExp = document.createElement("td");
    tdExp.className = "col-amount tx-amount--expense";
    tdExp.textContent = Data.formatCurrency(row.expenses);

    let tdNet = document.createElement("td");
    tdNet.className = "col-amount";
    tdNet.textContent = Data.formatCurrency(row.netBalance);
    if (row.netBalance < 0) {
      tdNet.classList.add("tx-amount--expense");
    } else if (row.netBalance > 0) {
      tdNet.classList.add("tx-amount--income");
    }

    tr.appendChild(tdMonth);
    tr.appendChild(tdInc);
    tr.appendChild(tdExp);
    tr.appendChild(tdNet);
    bodyFrag.appendChild(tr);
  });
  dom.reportsMonthlyTableBody.appendChild(bodyFrag);

  let footRow = document.createElement("tr");
  let tdTotalLabel = document.createElement("td");
  tdTotalLabel.textContent = "Annual Total (" + report.year + ")";

  let tdTotalInc = document.createElement("td");
  tdTotalInc.className = "col-amount tx-amount--income";
  tdTotalInc.textContent = Data.formatCurrency(report.totalIncome);

  let tdTotalExp = document.createElement("td");
  tdTotalExp.className = "col-amount tx-amount--expense";
  tdTotalExp.textContent = Data.formatCurrency(report.totalExpenses);

  let tdTotalNet = document.createElement("td");
  tdTotalNet.className = "col-amount";
  tdTotalNet.textContent = Data.formatCurrency(report.netBalance);
  if (report.netBalance < 0) {
    tdTotalNet.classList.add("tx-amount--expense");
  } else if (report.netBalance > 0) {
    tdTotalNet.classList.add("tx-amount--income");
  }

  footRow.appendChild(tdTotalLabel);
  footRow.appendChild(tdTotalInc);
  footRow.appendChild(tdTotalExp);
  footRow.appendChild(tdTotalNet);
  dom.reportsMonthlyTableFoot.appendChild(footRow);
}

/* ========================================================================
   Transaction Modal (Add & Edit)
   ======================================================================== */

function populateModalCategories(type, preferredCategory) {
  let categories = Data.getCategoriesForType(type);
  dom.txCategory.replaceChildren();
  categories.forEach(function (cat) {
    let opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    dom.txCategory.appendChild(opt);
  });
  if (preferredCategory && categories.includes(preferredCategory)) {
    dom.txCategory.value = preferredCategory;
  }
}

function setModalType(type, preferredCategory) {
  state.modalType = type === "income" ? "income" : "expense";
  dom.typeBtnExpense.classList.toggle("is-active", state.modalType === "expense");
  dom.typeBtnIncome.classList.toggle("is-active", state.modalType === "income");
  populateModalCategories(state.modalType, preferredCategory);
}

function clearTransactionErrors() {
  let fields = [
    [dom.txAmount, dom.txAmountError],
    [dom.txCategory, dom.txCategoryError],
    [dom.txDate, dom.txDateError],
    [dom.txDescription, dom.txDescriptionError]
  ];
  fields.forEach(function (pair) {
    pair[0].classList.remove("is-invalid");
    pair[1].hidden = true;
    pair[1].textContent = "";
  });
}

function openTransactionModal(existingTx) {
  clearTransactionErrors();

  if (existingTx) {
    state.editingId = existingTx.id;
    dom.txModalTitle.textContent = "Edit transaction";
    dom.txSubmitBtn.textContent = "Save changes";
    setModalType(existingTx.type, existingTx.category);
    dom.txAmount.value = existingTx.amount.toFixed(2);
    dom.txDate.value = existingTx.date;
    dom.txDescription.value = existingTx.description;
  } else {
    state.editingId = null;
    dom.txModalTitle.textContent = "Add a transaction";
    dom.txSubmitBtn.textContent = "Add transaction";
    setModalType("expense");
    dom.txAmount.value = "";
    dom.txDate.value = Data.getDefaultDateForMonth(state.selectedMonth);
    dom.txDescription.value = "";
  }

  dom.txModal.hidden = false;
  dom.txAmount.focus();
}

function closeTransactionModal() {
  dom.txModal.hidden = true;
  state.editingId = null;
}

function handleTransactionSubmit(event) {
  event.preventDefault();
  clearTransactionErrors();

  let validation = Data.validateTransactionInput({
    type: state.modalType,
    amount: dom.txAmount.value,
    category: dom.txCategory.value,
    date: dom.txDate.value,
    description: dom.txDescription.value
  });

  if (!validation.valid) {
    let errMap = [
      ["amount", dom.txAmount, dom.txAmountError],
      ["category", dom.txCategory, dom.txCategoryError],
      ["date", dom.txDate, dom.txDateError],
      ["description", dom.txDescription, dom.txDescriptionError]
    ];
    errMap.forEach(function (entry) {
      let msg = validation.errors[entry[0]];
      if (msg) {
        entry[1].classList.add("is-invalid");
        entry[2].textContent = msg;
        entry[2].hidden = false;
      }
    });
    return;
  }

  let cleaned = validation.cleaned;
  if (state.editingId) {
    state.data.transactions = state.data.transactions.map(function (tx) {
      if (tx.id !== state.editingId) return tx;
      return {
        id: tx.id,
        type: cleaned.type,
        amount: cleaned.amount,
        category: cleaned.category,
        date: cleaned.date,
        description: cleaned.description
      };
    });
    showToast("Transaction updated.");
  } else {
    state.data.transactions.push({
      id: Data.generateId(),
      type: cleaned.type,
      amount: cleaned.amount,
      category: cleaned.category,
      date: cleaned.date,
      description: cleaned.description
    });
    let txMonth = cleaned.date.slice(0, 7);
    if (txMonth !== state.selectedMonth) {
      showToast("Transaction added to " + Data.formatMonthLabel(txMonth) + ".");
    } else {
      showToast("Transaction added.");
    }
  }

  closeTransactionModal();
  saveAndRefresh();
}

/* ========================================================================
   Confirmation Modal
   ======================================================================== */

function openConfirmModal(options) {
  dom.confirmModalEyebrow.textContent = options.eyebrow || "PLEASE CONFIRM";
  dom.confirmModalTitle.textContent = options.title || "Are you sure?";
  dom.confirmModalMessage.textContent = options.message || "";
  dom.confirmAcceptBtn.textContent = options.confirmLabel || "Confirm";
  dom.confirmAcceptBtn.className = "btn " + (options.confirmClass || "btn-danger");
  state.confirmCallback = options.onConfirm || null;
  dom.confirmModal.hidden = false;
  dom.confirmAcceptBtn.focus();
}

function closeConfirmModal() {
  dom.confirmModal.hidden = true;
  state.confirmCallback = null;
}

function requestDeleteTransaction(tx) {
  let signedAmount = (tx.type === "income" ? "+" : "-") + Data.formatCurrency(tx.amount);
  openConfirmModal({
    eyebrow: "DELETE TRANSACTION",
    title: "Delete this transaction?",
    message:
      'Remove "' +
      tx.description +
      '" (' +
      signedAmount +
      " on " +
      Data.formatDisplayDate(tx.date) +
      ")? This cannot be undone.",
    confirmLabel: "Delete transaction",
    confirmClass: "btn-danger",
    onConfirm: function () {
      state.data.transactions = state.data.transactions.filter(function (item) {
        return item.id !== tx.id;
      });
      saveAndRefresh();
      showToast("Transaction deleted.");
    }
  });
}

/* ========================================================================
   Import & Export Handlers
   ======================================================================== */

function showImportFeedback(message, isError) {
  dom.importFeedback.textContent = message;
  dom.importFeedback.className = "import-feedback " + (isError ? "is-error" : "is-success");
  dom.importFeedback.hidden = false;
}

function resetImportUI() {
  state.pendingImportData = null;
  dom.importFileInput.value = "";
  dom.importFileName.textContent = "No file chosen";
  dom.importPreviewCard.hidden = true;
  dom.importPreviewStats.replaceChildren();
}

function handleImportFileChange() {
  let file = dom.importFileInput.files && dom.importFileInput.files[0];
  dom.importFeedback.hidden = true;
  dom.importPreviewCard.hidden = true;
  state.pendingImportData = null;

  if (!file) {
    dom.importFileName.textContent = "No file chosen";
    return;
  }

  dom.importFileName.textContent = file.name;
  Storage.readAndValidateBackupFile(file).then(function (result) {
    if (!result.valid) {
      showImportFeedback(result.error, true);
      return;
    }

    state.pendingImportData = result.data;
    let txCount = result.data.transactions.length;
    let budgetCount = Object.keys(result.data.budgets).length;

    dom.importPreviewStats.replaceChildren();
    let li1 = document.createElement("li");
    li1.textContent = txCount + " " + (txCount === 1 ? "transaction" : "transactions") + " found";
    let li2 = document.createElement("li");
    li2.textContent = budgetCount + " monthly " + (budgetCount === 1 ? "budget" : "budgets") + " found";

    let li3 = document.createElement("li");
    if (txCount > 0) {
      let sortedDates = result.data.transactions
        .map(function (t) { return t.date; })
        .sort();
      li3.textContent =
        "Date range: " +
        Data.formatDisplayDate(sortedDates[0]) +
        " to " +
        Data.formatDisplayDate(sortedDates[sortedDates.length - 1]);
    } else {
      li3.textContent = "Date range: No transactions in backup";
    }

    dom.importPreviewStats.appendChild(li1);
    dom.importPreviewStats.appendChild(li2);
    dom.importPreviewStats.appendChild(li3);
    dom.importPreviewCard.hidden = false;
  });
}

/* ========================================================================
   Save & Full Reactive Refresh
   ======================================================================== */

function saveAndRefresh() {
  Storage.saveAppState(state.data);
  renderPeriodSelectors();
  renderOverview();
  renderHistory();
  renderReports();
}

function bindEvents() {
  // Navigation tabs
  dom.navTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.dataset.tab);
    });
  });

  // Month Popover
  dom.monthTriggerBtn.addEventListener("click", function () {
    if (dom.monthPopover.hidden) {
      openMonthPopover();
    } else {
      closeMonthPopover();
    }
  });

  dom.popoverPrevYear.addEventListener("click", function () {
    state.popoverYear -= 1;
    renderMonthPopoverGrid();
  });

  dom.popoverNextYear.addEventListener("click", function () {
    state.popoverYear += 1;
    renderMonthPopoverGrid();
  });

  dom.popoverThisMonthBtn.addEventListener("click", function () {
    let today = new Date();
    selectMonth(Data.buildMonthKey(today.getFullYear(), today.getMonth()));
    closeMonthPopover();
  });

  dom.popoverCloseBtn.addEventListener("click", closeMonthPopover);

  document.addEventListener("click", function (event) {
    if (!dom.monthPopover.hidden && !dom.monthPickerControl.contains(event.target)) {
      closeMonthPopover();
    }
  });

  // Report Year Selector
  dom.reportYearSelect.addEventListener("change", function () {
    state.selectedYear = Number(dom.reportYearSelect.value);
    renderReports();
  });

  // Budget Form
  dom.budgetForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearBudgetError();

    let check = Data.validateBudgetLimit(dom.budgetLimitInput.value);
    if (!check.valid) {
      dom.budgetLimitInput.classList.add("is-invalid");
      dom.budgetError.textContent = check.error;
      dom.budgetError.hidden = false;
      return;
    }

    state.data.budgets[state.selectedMonth] = check.value;
    saveAndRefresh();
    showToast("Monthly budget saved.");
  });

  dom.removeBudgetBtn.addEventListener("click", function () {
    delete state.data.budgets[state.selectedMonth];
    clearBudgetError();
    saveAndRefresh();
    showToast("Monthly budget removed.");
  });

  // History Search, Filters & Sort
  dom.historySearchInput.addEventListener("input", function () {
    state.historyFilters.search = dom.historySearchInput.value;
    renderHistory();
  });

  dom.historySearchClear.addEventListener("click", function () {
    state.historyFilters.search = "";
    dom.historySearchInput.value = "";
    renderHistory();
    dom.historySearchInput.focus();
  });

  dom.historyTypeFilter.addEventListener("change", function () {
    state.historyFilters.type = dom.historyTypeFilter.value;
    renderHistory();
  });

  dom.historyCategoryFilter.addEventListener("change", function () {
    state.historyFilters.category = dom.historyCategoryFilter.value;
    renderHistory();
  });

  dom.historyMonthFilter.addEventListener("change", function () {
    state.historyFilters.month = dom.historyMonthFilter.value;
    if (state.historyFilters.month !== "all") {
      state.selectedMonth = state.historyFilters.month;
      renderPeriodSelectors();
      renderOverview();
    }
    renderHistory();
  });

  dom.historySortSelect.addEventListener("change", function () {
    state.historyFilters.sortBy = dom.historySortSelect.value;
    renderHistory();
  });

  // Transaction Modal
  dom.openAddModalBtn.addEventListener("click", function () {
    openTransactionModal(null);
  });
  dom.txModalClose.addEventListener("click", closeTransactionModal);
  dom.txCancelBtn.addEventListener("click", closeTransactionModal);
  dom.typeBtnExpense.addEventListener("click", function () {
    setModalType("expense");
  });
  dom.typeBtnIncome.addEventListener("click", function () {
    setModalType("income");
  });
  dom.txForm.addEventListener("submit", handleTransactionSubmit);
  dom.txModal.addEventListener("click", function (event) {
    if (event.target === dom.txModal) closeTransactionModal();
  });

  // Confirm Modal
  dom.confirmModalClose.addEventListener("click", closeConfirmModal);
  dom.confirmCancelBtn.addEventListener("click", closeConfirmModal);
  dom.confirmAcceptBtn.addEventListener("click", function () {
    let cb = state.confirmCallback;
    closeConfirmModal();
    if (typeof cb === "function") cb();
  });
  dom.confirmModal.addEventListener("click", function (event) {
    if (event.target === dom.confirmModal) closeConfirmModal();
  });

  // Escape closes active popovers/modals
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!dom.confirmModal.hidden) closeConfirmModal();
    else if (!dom.txModal.hidden) closeTransactionModal();
    else if (!dom.monthPopover.hidden) closeMonthPopover();
  });

  // Import & Export
  dom.exportJsonBtn.addEventListener("click", function () {
    Storage.exportBackupJSON(state.data);
    showToast("Backup downloaded as JSON.");
  });

  dom.importFileInput.addEventListener("change", handleImportFileChange);

  dom.confirmImportBtn.addEventListener("click", function () {
    if (!state.pendingImportData) return;
    let imported = state.pendingImportData;

    openConfirmModal({
      eyebrow: "CONFIRM BACKUP RESTORE",
      title: "Replace existing data?",
      message:
        "This will replace all current transactions and monthly budgets with the " +
        imported.transactions.length +
        " transactions in your backup file.",
      confirmLabel: "Replace existing data",
      confirmClass: "btn-danger",
      onConfirm: function () {
        state.data = imported;
        resetImportUI();
        saveAndRefresh();
        showImportFeedback(
          "Backup restored. All transactions and budgets were replaced and saved in this browser.",
          false
        );
        showToast("Backup restored successfully.");
      }
    });
  });

  dom.cancelImportBtn.addEventListener("click", function () {
    resetImportUI();
    dom.importFeedback.hidden = true;
  });

  dom.resetSampleBtn.addEventListener("click", function () {
    openConfirmModal({
      eyebrow: "RESTORE SAMPLE DATA",
      title: "Load built-in sample dataset?",
      message:
        "This will replace your current data with the 24-month demonstration dataset (2025-2026).",
      confirmLabel: "Restore sample data",
      confirmClass: "btn-primary",
      onConfirm: function () {
        state.data = Data.createSampleData();
        resetImportUI();
        dom.importFeedback.hidden = true;
        saveAndRefresh();
        showToast("24-month sample dataset restored.");
      }
    });
  });
}

function init() {
  cacheDom();
  bindEvents();
  renderPeriodSelectors();
  renderOverview();
  renderHistory();
  renderReports();
  switchTab("overview");
}

document.addEventListener("DOMContentLoaded", init);
