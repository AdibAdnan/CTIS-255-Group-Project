/* ==========================================================================
   data.js — Categories, calculations, validation, and 2-year sample dataset
   ========================================================================== */

let INCOME_CATEGORIES = [
  "Scholarship",
  "Family Support",
  "Part-time Job",
  "Other income"
];

let EXPENSE_CATEGORIES = [
  "Food",
  "Transportation",
  "Education",
  "Entertainment",
  "Housing",
  "Health",
  "Other expense"
];

let ALL_CATEGORIES = EXPENSE_CATEGORIES.concat(INCOME_CATEGORIES);

let MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

let SHORT_MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

let CATEGORY_COLORS = {
  Housing: "#145e3d",
  Food: "#c4452d",
  Education: "#2563eb",
  Transportation: "#d97706",
  Entertainment: "#7c3aed",
  Health: "#0d9488",
  "Other expense": "#64748b"
};

function getCategoriesForType(type) {
  return type === "income" ? INCOME_CATEGORIES.slice() : EXPENSE_CATEGORIES.slice();
}

function getCategoryColor(category) {
  return CATEGORY_COLORS[category] || "#64748b";
}

function roundMoney(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

function formatCurrency(amount) {
  let value = roundMoney(amount || 0);
  let absFormatted = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return value < 0 ? "-$" + absFormatted : "$" + absFormatted;
}

function padTwo(num) {
  return String(num).padStart(2, "0");
}

function buildMonthKey(year, monthIndexZeroBased) {
  return year + "-" + padTwo(monthIndexZeroBased + 1);
}

function parseMonthKey(monthKey) {
  let parts = String(monthKey || "").split("-");
  let year = Number(parts[0]);
  let month = Number(parts[1]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return { year: 2026, monthIndex: 11 };
  }
  return { year: year, monthIndex: month - 1 };
}

function formatMonthLabel(monthKey) {
  let parsed = parseMonthKey(monthKey);
  return MONTH_NAMES[parsed.monthIndex] + " " + parsed.year;
}

function formatDisplayDate(isoDate) {
  if (!isValidIsoDate(isoDate)) return String(isoDate || "");
  let parts = isoDate.split("-");
  let year = Number(parts[0]);
  let monthIdx = Number(parts[1]) - 1;
  let day = Number(parts[2]);
  return SHORT_MONTH_NAMES[monthIdx] + " " + day + ", " + year;
}

function isValidIsoDate(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  let parts = dateStr.split("-");
  let year = Number(parts[0]);
  let month = Number(parts[1]);
  let day = Number(parts[2]);
  if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  let check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

function getDefaultDateForMonth(monthKey) {
  let today = new Date();
  let todayMonthKey = buildMonthKey(today.getFullYear(), today.getMonth());
  if (monthKey === todayMonthKey) {
    return todayMonthKey + "-" + padTwo(today.getDate());
  }
  return monthKey + "-07";
}

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "tx-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
}

function validateTransactionInput(input) {
  let errors = {};
  let type = input && input.type;
  if (type !== "income" && type !== "expense") {
    errors.type = "Please choose Income or Expense.";
  }

  let rawAmount = input ? input.amount : "";
  let amount = Number(rawAmount);
  if (rawAmount === "" || rawAmount === null || rawAmount === undefined || !Number.isFinite(amount)) {
    errors.amount = "Enter a valid amount.";
  } else if (amount <= 0) {
    errors.amount = "Amount must be greater than $0.00.";
  } else if (amount > 1000000) {
    errors.amount = "Amount cannot exceed $1,000,000.00.";
  }

  let validCategories = getCategoriesForType(type === "income" ? "income" : "expense");
  let category = input && typeof input.category === "string" ? input.category.trim() : "";
  if (!validCategories.includes(category)) {
    errors.category = "Select a valid category.";
  }

  let date = input && typeof input.date === "string" ? input.date.trim() : "";
  if (!isValidIsoDate(date)) {
    errors.date = "Enter a valid date (YYYY-MM-DD).";
  }

  let description = input && typeof input.description === "string" ? input.description.trim() : "";
  if (!description) {
    errors.description = "Enter a short description.";
  } else if (description.length > 120) {
    errors.description = "Description must be 120 characters or fewer.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors: errors,
    cleaned: {
      type: type,
      amount: roundMoney(amount),
      category: category,
      date: date,
      description: description
    }
  };
}

function validateBudgetLimit(rawLimit) {
  if (rawLimit === "" || rawLimit === null || rawLimit === undefined) {
    return { valid: false, error: "Enter a spending limit greater than $0.00." };
  }
  let limit = Number(rawLimit);
  if (!Number.isFinite(limit) || limit <= 0) {
    return { valid: false, error: "Spending limit must be greater than $0.00." };
  }
  if (limit > 1000000) {
    return { valid: false, error: "Spending limit cannot exceed $1,000,000.00." };
  }
  return { valid: true, value: roundMoney(limit) };
}

function validateBackupPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { valid: false, error: "Backup file must contain a JSON object." };
  }
  if (!Array.isArray(payload.transactions)) {
    return { valid: false, error: "Backup file is missing a valid 'transactions' list." };
  }
  if (payload.budgets !== undefined && (typeof payload.budgets !== "object" || payload.budgets === null || Array.isArray(payload.budgets))) {
    return { valid: false, error: "Backup file has an invalid 'budgets' section." };
  }

  let normalizedTransactions = [];
  let seenIds = new Set();

  for (let i = 0; i < payload.transactions.length; i++) {
    let item = payload.transactions[i];
    if (!item || typeof item !== "object") {
      return { valid: false, error: "Transaction #" + (i + 1) + " is malformed." };
    }
    let check = validateTransactionInput(item);
    if (!check.valid) {
      let firstErr = Object.values(check.errors)[0];
      return { valid: false, error: "Transaction #" + (i + 1) + ": " + firstErr };
    }
    let txId = typeof item.id === "string" && item.id.trim() ? item.id.trim() : generateId();
    if (seenIds.has(txId)) {
      txId = generateId();
    }
    seenIds.add(txId);

    normalizedTransactions.push({
      id: txId,
      type: check.cleaned.type,
      amount: check.cleaned.amount,
      category: check.cleaned.category,
      date: check.cleaned.date,
      description: check.cleaned.description
    });
  }

  let normalizedBudgets = {};
  let rawBudgets = payload.budgets || {};
  let budgetKeys = Object.keys(rawBudgets);
  for (let j = 0; j < budgetKeys.length; j++) {
    let monthKey = budgetKeys[j];
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey)) {
      return { valid: false, error: "Invalid budget month key '" + monthKey + "'." };
    }
    let limitCheck = validateBudgetLimit(rawBudgets[monthKey]);
    if (!limitCheck.valid) {
      return { valid: false, error: "Budget for " + monthKey + ": " + limitCheck.error };
    }
    normalizedBudgets[monthKey] = limitCheck.value;
  }

  return {
    valid: true,
    data: {
      transactions: normalizedTransactions,
      budgets: normalizedBudgets
    }
  };
}

function calculateMonthlySummary(transactions, monthKey) {
  let totalIncome = 0;
  let totalExpenses = 0;
  let incomeCount = 0;
  let expenseCount = 0;
  let byCategory = {};

  for (let i = 0; i < transactions.length; i++) {
    let tx = transactions[i];
    if (tx.date.slice(0, 7) !== monthKey) continue;

    if (tx.type === "income") {
      totalIncome = roundMoney(totalIncome + tx.amount);
      incomeCount++;
    } else {
      totalExpenses = roundMoney(totalExpenses + tx.amount);
      expenseCount++;
      byCategory[tx.category] = roundMoney((byCategory[tx.category] || 0) + tx.amount);
    }
  }

  let categoryBreakdown = Object.keys(byCategory)
    .map(function (category) {
      let amount = byCategory[category];
      let percent = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
      return {
        category: category,
        amount: amount,
        percent: percent,
        color: getCategoryColor(category)
      };
    })
    .sort(function (a, b) {
      return b.amount - a.amount;
    });

  return {
    totalIncome: totalIncome,
    totalExpenses: totalExpenses,
    netBalance: roundMoney(totalIncome - totalExpenses),
    incomeCount: incomeCount,
    expenseCount: expenseCount,
    categoryBreakdown: categoryBreakdown
  };
}

function calculateAnnualSummary(transactions, year) {
  let yearPrefix = String(year) + "-";
  let monthlyBreakdown = MONTH_NAMES.map(function (name, idx) {
    return {
      monthIndex: idx,
      monthName: name,
      shortName: SHORT_MONTH_NAMES[idx],
      monthKey: buildMonthKey(year, idx),
      income: 0,
      expenses: 0,
      netBalance: 0
    };
  });

  let byCategory = {};
  let totalIncome = 0;
  let totalExpenses = 0;

  for (let i = 0; i < transactions.length; i++) {
    let tx = transactions[i];
    if (tx.date.slice(0, 5) !== yearPrefix) continue;

    let monthIdx = Number(tx.date.slice(5, 7)) - 1;
    if (monthIdx < 0 || monthIdx > 11) continue;

    if (tx.type === "income") {
      monthlyBreakdown[monthIdx].income = roundMoney(monthlyBreakdown[monthIdx].income + tx.amount);
      totalIncome = roundMoney(totalIncome + tx.amount);
    } else {
      monthlyBreakdown[monthIdx].expenses = roundMoney(monthlyBreakdown[monthIdx].expenses + tx.amount);
      totalExpenses = roundMoney(totalExpenses + tx.amount);
      byCategory[tx.category] = roundMoney((byCategory[tx.category] || 0) + tx.amount);
    }
  }

  let highestSpendingMonth = null;
  for (let m = 0; m < 12; m++) {
    let row = monthlyBreakdown[m];
    row.netBalance = roundMoney(row.income - row.expenses);
    if (row.expenses > 0 && (!highestSpendingMonth || row.expenses > highestSpendingMonth.expenses)) {
      highestSpendingMonth = {
        monthName: row.monthName,
        expenses: row.expenses
      };
    }
  }

  let categoryBreakdown = Object.keys(byCategory)
    .map(function (category) {
      let amount = byCategory[category];
      let percent = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
      return {
        category: category,
        amount: amount,
        percent: percent,
        color: getCategoryColor(category)
      };
    })
    .sort(function (a, b) {
      return b.amount - a.amount;
    });

  return {
    year: year,
    totalIncome: totalIncome,
    totalExpenses: totalExpenses,
    netBalance: roundMoney(totalIncome - totalExpenses),
    averageMonthlyExpenses: roundMoney(totalExpenses / 12),
    highestSpendingMonth: highestSpendingMonth,
    monthlyBreakdown: monthlyBreakdown,
    categoryBreakdown: categoryBreakdown
  };
}

function filterAndSortTransactions(transactions, filters) {
  let month = filters.month || "all";
  let type = filters.type || "all";
  let category = filters.category || "all";
  let search = String(filters.search || "").trim().toLowerCase();
  let sortBy = filters.sortBy || "date-desc";

  let filtered = transactions.filter(function (tx) {
    if (month !== "all" && tx.date.slice(0, 7) !== month) return false;
    if (type !== "all" && tx.type !== type) return false;
    if (category !== "all" && tx.category !== category) return false;
    if (search && tx.description.toLowerCase().indexOf(search) === -1) return false;
    return true;
  });

  filtered.sort(function (a, b) {
    if (sortBy === "date-asc") {
      return a.date.localeCompare(b.date) || a.description.localeCompare(b.description);
    }
    if (sortBy === "amount-desc") {
      return b.amount - a.amount || b.date.localeCompare(a.date);
    }
    if (sortBy === "amount-asc") {
      return a.amount - b.amount || b.date.localeCompare(a.date);
    }
    return b.date.localeCompare(a.date) || a.description.localeCompare(b.description);
  });

  return filtered;
}

function getAvailableYears(transactions, currentMonthKey) {
  let yearSet = new Set([2024, 2025, 2026, 2027]);
  if (currentMonthKey) {
    yearSet.add(parseMonthKey(currentMonthKey).year);
  }
  for (let i = 0; i < transactions.length; i++) {
    let yr = Number(transactions[i].date.slice(0, 4));
    if (Number.isInteger(yr)) yearSet.add(yr);
  }
  return Array.from(yearSet).sort(function (a, b) { return b - a; });
}

function getAvailableMonthKeys(transactions, activeMonthKey) {
  let monthSet = new Set();
  if (activeMonthKey) monthSet.add(activeMonthKey);
  for (let i = 0; i < transactions.length; i++) {
    monthSet.add(transactions[i].date.slice(0, 7));
  }
  return Array.from(monthSet).sort(function (a, b) { return b.localeCompare(a); });
}

/**
 * Generates realistic student budget data covering every month of 2025 and 2026,
 * except December 2026, which is intentionally left unpopulated (23 months).
 */
function createSampleData() {
  let transactions = [];
  let budgets = {};
  let seq = 1;

  function add(type, amount, category, date, description) {
    transactions.push({
      id: "sample-" + seq++,
      type: type,
      amount: roundMoney(amount),
      category: category,
      date: date,
      description: description
    });
  }

  let years = [2025, 2026];
  years.forEach(function (year) {
    let yearOffset = year === 2026 ? 1 : 0;

    for (let m = 0; m < 12; m++) {
      // Do not populate data for December 2026
      if (year === 2026 && m === 11) continue;

      let ym = buildMonthKey(year, m);
      let monthNum = m + 1;

      // Monthly income
      add("income", 450 + yearOffset * 30, "Scholarship", ym + "-01", "University Merit Scholarship");
      add("income", 350 + yearOffset * 25, "Family Support", ym + "-03", "Monthly Family Support");

      // Part-time tutoring / campus job (more hours during semester, summer internship boost)
      if (monthNum >= 6 && monthNum <= 8) {
        add("income", 380 + yearOffset * 40, "Part-time Job", ym + "-18", "Summer Campus Library Shift");
      } else if (monthNum === 9 || monthNum === 2) {
        add("income", 240 + yearOffset * 30, "Part-time Job", ym + "-15", "Peer Tutoring Sessions");
      } else {
        add("income", 175 + (m % 3) * 20, "Part-time Job", ym + "-15", "Campus Lab Assistant");
      }

      if (monthNum === 1 || monthNum === 10) {
        add("income", 90 + yearOffset * 15, "Other income", ym + "-22", "Sold Used Textbooks");
      }

      // Monthly recurring & seasonal expenses
      add("expense", 340 + yearOffset * 20, "Housing", ym + "-02", "Student Dormitory & Utilities");
      add("expense", 145 + (m % 4) * 18, "Food", ym + "-06", "Weekly Groceries & Meal Prep");
      add("expense", 42 + (m % 3) * 9, "Food", ym + "-19", "Campus Cafeteria & Coffee");
      add("expense", 45 + yearOffset * 5, "Transportation", ym + "-05", "Monthly Student Transit Pass");

      // Semester peaks in Feb and Sep (textbooks, course registration materials)
      if (monthNum === 2 || monthNum === 9) {
        add("expense", 185 + yearOffset * 25, "Education", ym + "-10", "Semester Textbooks & Lab Kit");
        add("expense", 75, "Housing", ym + "-12", "Dorm Supplies & Bedding");
      } else {
        add("expense", 28 + (m % 3) * 12, "Education", ym + "-11", "Course Notes & Printing");
      }

      // Entertainment & social
      add("expense", 35 + (m % 4) * 15, "Entertainment", ym + "-21", monthNum === 7 ? "Summer Concert & Cinema" : "Cinema & Weekend Hangout");

      // Health & pharmacy
      if (monthNum % 2 === 0 || monthNum === 9) {
        add("expense", 45 + (m % 3) * 20, "Health", ym + "-14", monthNum === 9 ? "Annual Dental Checkup" : "Pharmacy & Vitamins");
      }

      // Occasional extra expense
      if (monthNum === 4 || monthNum === 11) {
        add("expense", 58 + yearOffset * 10, "Other expense", ym + "-24", "Winter Jacket & Backpack Repair");
      }

      // Monthly budget limits (Sep 2026 intentionally exceeds limit to demonstrate warning)
      budgets[ym] = monthNum === 9 ? 780 : 880 + yearOffset * 40;
    }
  });

  return {
    transactions: transactions,
    budgets: budgets
  };
}

export {
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  ALL_CATEGORIES,
  MONTH_NAMES,
  SHORT_MONTH_NAMES,
  getCategoriesForType,
  getCategoryColor,
  roundMoney,
  formatCurrency,
  buildMonthKey,
  parseMonthKey,
  formatMonthLabel,
  formatDisplayDate,
  isValidIsoDate,
  getDefaultDateForMonth,
  generateId,
  validateTransactionInput,
  validateBudgetLimit,
  validateBackupPayload,
  calculateMonthlySummary,
  calculateAnnualSummary,
  filterAndSortTransactions,
  getAvailableYears,
  getAvailableMonthKeys,
  createSampleData
};
