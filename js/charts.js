/* ==========================================================================
   charts.js — Pure DOM & SVG visualizations for Overview and Annual Reports
   ========================================================================== */

import * as PocketData from "./data.js";

let SVG_NS = "http://www.w3.org/2000/svg";

function renderSpendingBreakdown(container, breakdown) {
  container.replaceChildren();

  if (!breakdown || breakdown.length === 0) {
    let empty = document.createElement("p");
    empty.className = "breakdown-empty";
    empty.textContent = "Your expense categories will appear here when you add a transaction.";
    container.appendChild(empty);
    return;
  }

  let fragment = document.createDocumentFragment();
  breakdown.forEach(function (item) {
    let wrapper = document.createElement("div");
    wrapper.className = "breakdown-item";

    let row = document.createElement("div");
    row.className = "breakdown-row";

    let catWrap = document.createElement("span");
    catWrap.className = "breakdown-cat";

    let dot = document.createElement("span");
    dot.className = "cat-dot";
    dot.style.backgroundColor = item.color;

    let catText = document.createElement("span");
    catText.textContent = item.category;
    catWrap.appendChild(dot);
    catWrap.appendChild(catText);

    let metrics = document.createElement("span");
    metrics.className = "breakdown-metrics";

    let amountSpan = document.createElement("span");
    amountSpan.className = "breakdown-amount";
    amountSpan.textContent = PocketData.formatCurrency(item.amount);

    let pctSpan = document.createElement("span");
    pctSpan.className = "breakdown-pct";
    pctSpan.textContent = item.percent.toFixed(1) + "%";

    metrics.appendChild(amountSpan);
    metrics.appendChild(pctSpan);

    row.appendChild(catWrap);
    row.appendChild(metrics);

    let track = document.createElement("div");
    track.className = "breakdown-track";

    let bar = document.createElement("div");
    bar.className = "breakdown-bar";
    bar.style.width = Math.max(2, Math.min(100, item.percent)).toFixed(1) + "%";
    bar.style.backgroundColor = item.color;
    track.appendChild(bar);

    wrapper.appendChild(row);
    wrapper.appendChild(track);
    fragment.appendChild(wrapper);
  });

  container.appendChild(fragment);
}

function renderMonthlyBarChart(container, scaleEl, monthlyBreakdown) {
  container.replaceChildren();

  let maxVal = 0;
  monthlyBreakdown.forEach(function (m) {
    if (m.income > maxVal) maxVal = m.income;
    if (m.expenses > maxVal) maxVal = m.expenses;
  });

  scaleEl.textContent = "Scale: $0.00 to " + PocketData.formatCurrency(maxVal);

  let grid = document.createElement("div");
  grid.className = "bar-chart-grid";

  let effectiveMax = maxVal > 0 ? maxVal : 1;

  monthlyBreakdown.forEach(function (m) {
    let col = document.createElement("div");
    col.className = "bar-month-col";
    col.tabIndex = 0;
    col.setAttribute(
      "aria-label",
      m.monthName +
        ": Income " +
        PocketData.formatCurrency(m.income) +
        ", Expenses " +
        PocketData.formatCurrency(m.expenses) +
        ", Net " +
        PocketData.formatCurrency(m.netBalance)
    );

    let tooltip = document.createElement("div");
    tooltip.className = "bar-tooltip";

    let tipTitle = document.createElement("strong");
    tipTitle.textContent = m.monthName;
    tooltip.appendChild(tipTitle);

    let tipInc = document.createElement("div");
    tipInc.textContent = "Income: " + PocketData.formatCurrency(m.income);
    tooltip.appendChild(tipInc);

    let tipExp = document.createElement("div");
    tipExp.textContent = "Expenses: " + PocketData.formatCurrency(m.expenses);
    tooltip.appendChild(tipExp);

    let tipNet = document.createElement("div");
    tipNet.textContent = "Net: " + PocketData.formatCurrency(m.netBalance);
    tooltip.appendChild(tipNet);

    let pair = document.createElement("div");
    pair.className = "bar-pair";

    let incBar = document.createElement("div");
    incBar.className = "bar-rect bar-rect--income";
    let incPct = m.income > 0 ? Math.max(3, (m.income / effectiveMax) * 100) : 0;
    incBar.style.height = incPct.toFixed(1) + "%";

    let expBar = document.createElement("div");
    expBar.className = "bar-rect bar-rect--expense";
    let expPct = m.expenses > 0 ? Math.max(3, (m.expenses / effectiveMax) * 100) : 0;
    expBar.style.height = expPct.toFixed(1) + "%";

    pair.appendChild(incBar);
    pair.appendChild(expBar);

    let label = document.createElement("span");
    label.className = "bar-month-label";
    label.textContent = m.shortName;

    col.appendChild(tooltip);
    col.appendChild(pair);
    col.appendChild(label);
    grid.appendChild(col);
  });

  container.appendChild(grid);
}

function renderAnnualDonutChart(container, breakdown, totalExpenses) {
  container.replaceChildren();

  if (!breakdown || breakdown.length === 0 || totalExpenses <= 0) {
    let empty = document.createElement("div");
    empty.className = "empty-state";
    empty.style.width = "100%";
    let title = document.createElement("p");
    title.className = "empty-title";
    title.textContent = "No expenses recorded for this year";
    let desc = document.createElement("p");
    desc.className = "empty-desc";
    desc.textContent = "Add expense transactions or choose another year to view the category breakdown.";
    empty.appendChild(title);
    empty.appendChild(desc);
    container.appendChild(empty);
    return;
  }

  let svgWrap = document.createElement("div");
  svgWrap.className = "donut-svg-wrap";

  let size = 168;
  let radius = 56;
  let strokeWidth = 30;
  let circumference = 2 * Math.PI * radius;

  let svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 " + size + " " + size);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Annual expense distribution donut chart");

  let bgRing = document.createElementNS(SVG_NS, "circle");
  bgRing.setAttribute("cx", String(size / 2));
  bgRing.setAttribute("cy", String(size / 2));
  bgRing.setAttribute("r", String(radius));
  bgRing.setAttribute("fill", "none");
  bgRing.setAttribute("stroke", "#ecefe8");
  bgRing.setAttribute("stroke-width", String(strokeWidth));
  svg.appendChild(bgRing);

  let cumulativeOffset = 0;
  breakdown.forEach(function (item) {
    let sliceLength = (item.percent / 100) * circumference;
    let circle = document.createElementNS(SVG_NS, "circle");
    circle.setAttribute("cx", String(size / 2));
    circle.setAttribute("cy", String(size / 2));
    circle.setAttribute("r", String(radius));
    circle.setAttribute("fill", "none");
    circle.setAttribute("stroke", item.color);
    circle.setAttribute("stroke-width", String(strokeWidth));
    circle.setAttribute("stroke-dasharray", sliceLength.toFixed(2) + " " + circumference.toFixed(2));
    circle.setAttribute("stroke-dashoffset", (-cumulativeOffset).toFixed(2));
    circle.setAttribute("transform", "rotate(-90 " + size / 2 + " " + size / 2 + ")");

    let titleNode = document.createElementNS(SVG_NS, "title");
    titleNode.textContent =
      item.category +
      ": " +
      PocketData.formatCurrency(item.amount) +
      " (" +
      item.percent.toFixed(1) +
      "%)";
    circle.appendChild(titleNode);
    svg.appendChild(circle);

    cumulativeOffset += sliceLength;
  });

  svgWrap.appendChild(svg);

  let legend = document.createElement("div");
  legend.className = "donut-legend";

  breakdown.forEach(function (item) {
    let row = document.createElement("div");
    row.className = "donut-legend-row";
    row.title = PocketData.formatCurrency(item.amount);

    let nameWrap = document.createElement("span");
    nameWrap.className = "donut-legend-name";

    let dot = document.createElement("span");
    dot.className = "cat-dot";
    dot.style.backgroundColor = item.color;

    let nameText = document.createElement("span");
    nameText.textContent = item.category;

    nameWrap.appendChild(dot);
    nameWrap.appendChild(nameText);

    let valSpan = document.createElement("span");
    valSpan.className = "donut-legend-val";
    valSpan.textContent =
      PocketData.formatCurrency(item.amount) + " (" + item.percent.toFixed(1) + "%)";

    row.appendChild(nameWrap);
    row.appendChild(valSpan);
    legend.appendChild(row);
  });

  container.appendChild(svgWrap);
  container.appendChild(legend);
}

export {
  renderSpendingBreakdown,
  renderMonthlyBarChart,
  renderAnnualDonutChart
};
