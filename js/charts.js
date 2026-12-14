/* ==========================================================================
   charts.js — Pure DOM & SVG visualizations for Overview and Annual Reports
   ========================================================================== */

(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function renderSpendingBreakdown(container, breakdown) {
    container.replaceChildren();

    if (!breakdown || breakdown.length === 0) {
      var empty = document.createElement("p");
      empty.className = "breakdown-empty";
      empty.textContent = "Your expense categories will appear here when you add a transaction.";
      container.appendChild(empty);
      return;
    }

    var fragment = document.createDocumentFragment();
    breakdown.forEach(function (item) {
      var wrapper = document.createElement("div");
      wrapper.className = "breakdown-item";

      var row = document.createElement("div");
      row.className = "breakdown-row";

      var catWrap = document.createElement("span");
      catWrap.className = "breakdown-cat";

      var dot = document.createElement("span");
      dot.className = "cat-dot";
      dot.style.backgroundColor = item.color;

      var catText = document.createElement("span");
      catText.textContent = item.category;
      catWrap.appendChild(dot);
      catWrap.appendChild(catText);

      var metrics = document.createElement("span");
      metrics.className = "breakdown-metrics";

      var amountSpan = document.createElement("span");
      amountSpan.className = "breakdown-amount";
      amountSpan.textContent = global.PocketData.formatCurrency(item.amount);

      var pctSpan = document.createElement("span");
      pctSpan.className = "breakdown-pct";
      pctSpan.textContent = item.percent.toFixed(1) + "%";

      metrics.appendChild(amountSpan);
      metrics.appendChild(pctSpan);

      row.appendChild(catWrap);
      row.appendChild(metrics);

      var track = document.createElement("div");
      track.className = "breakdown-track";

      var bar = document.createElement("div");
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

    var maxVal = 0;
    monthlyBreakdown.forEach(function (m) {
      if (m.income > maxVal) maxVal = m.income;
      if (m.expenses > maxVal) maxVal = m.expenses;
    });

    scaleEl.textContent = "Scale: $0.00 to " + global.PocketData.formatCurrency(maxVal);

    var grid = document.createElement("div");
    grid.className = "bar-chart-grid";

    var effectiveMax = maxVal > 0 ? maxVal : 1;

    monthlyBreakdown.forEach(function (m) {
      var col = document.createElement("div");
      col.className = "bar-month-col";
      col.tabIndex = 0;
      col.setAttribute(
        "aria-label",
        m.monthName +
          ": Income " +
          global.PocketData.formatCurrency(m.income) +
          ", Expenses " +
          global.PocketData.formatCurrency(m.expenses) +
          ", Net " +
          global.PocketData.formatCurrency(m.netBalance)
      );

      var tooltip = document.createElement("div");
      tooltip.className = "bar-tooltip";

      var tipTitle = document.createElement("strong");
      tipTitle.textContent = m.monthName;
      tooltip.appendChild(tipTitle);

      var tipInc = document.createElement("div");
      tipInc.textContent = "Income: " + global.PocketData.formatCurrency(m.income);
      tooltip.appendChild(tipInc);

      var tipExp = document.createElement("div");
      tipExp.textContent = "Expenses: " + global.PocketData.formatCurrency(m.expenses);
      tooltip.appendChild(tipExp);

      var tipNet = document.createElement("div");
      tipNet.textContent = "Net: " + global.PocketData.formatCurrency(m.netBalance);
      tooltip.appendChild(tipNet);

      var pair = document.createElement("div");
      pair.className = "bar-pair";

      var incBar = document.createElement("div");
      incBar.className = "bar-rect bar-rect--income";
      var incPct = m.income > 0 ? Math.max(3, (m.income / effectiveMax) * 100) : 0;
      incBar.style.height = incPct.toFixed(1) + "%";

      var expBar = document.createElement("div");
      expBar.className = "bar-rect bar-rect--expense";
      var expPct = m.expenses > 0 ? Math.max(3, (m.expenses / effectiveMax) * 100) : 0;
      expBar.style.height = expPct.toFixed(1) + "%";

      pair.appendChild(incBar);
      pair.appendChild(expBar);

      var label = document.createElement("span");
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
      var empty = document.createElement("div");
      empty.className = "empty-state";
      empty.style.width = "100%";
      var title = document.createElement("p");
      title.className = "empty-title";
      title.textContent = "No expenses recorded for this year";
      var desc = document.createElement("p");
      desc.className = "empty-desc";
      desc.textContent = "Add expense transactions or choose another year to view the category breakdown.";
      empty.appendChild(title);
      empty.appendChild(desc);
      container.appendChild(empty);
      return;
    }

    var svgWrap = document.createElement("div");
    svgWrap.className = "donut-svg-wrap";

    var size = 168;
    var radius = 56;
    var strokeWidth = 30;
    var circumference = 2 * Math.PI * radius;

    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + size + " " + size);
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Annual expense distribution donut chart");

    var bgRing = document.createElementNS(SVG_NS, "circle");
    bgRing.setAttribute("cx", String(size / 2));
    bgRing.setAttribute("cy", String(size / 2));
    bgRing.setAttribute("r", String(radius));
    bgRing.setAttribute("fill", "none");
    bgRing.setAttribute("stroke", "#ecefe8");
    bgRing.setAttribute("stroke-width", String(strokeWidth));
    svg.appendChild(bgRing);

    var cumulativeOffset = 0;
    breakdown.forEach(function (item) {
      var sliceLength = (item.percent / 100) * circumference;
      var circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("cx", String(size / 2));
      circle.setAttribute("cy", String(size / 2));
      circle.setAttribute("r", String(radius));
      circle.setAttribute("fill", "none");
      circle.setAttribute("stroke", item.color);
      circle.setAttribute("stroke-width", String(strokeWidth));
      circle.setAttribute("stroke-dasharray", sliceLength.toFixed(2) + " " + circumference.toFixed(2));
      circle.setAttribute("stroke-dashoffset", (-cumulativeOffset).toFixed(2));
      circle.setAttribute("transform", "rotate(-90 " + size / 2 + " " + size / 2 + ")");

      var titleNode = document.createElementNS(SVG_NS, "title");
      titleNode.textContent =
        item.category +
        ": " +
        global.PocketData.formatCurrency(item.amount) +
        " (" +
        item.percent.toFixed(1) +
        "%)";
      circle.appendChild(titleNode);
      svg.appendChild(circle);

      cumulativeOffset += sliceLength;
    });

    svgWrap.appendChild(svg);

    var legend = document.createElement("div");
    legend.className = "donut-legend";

    breakdown.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "donut-legend-row";
      row.title = global.PocketData.formatCurrency(item.amount);

      var nameWrap = document.createElement("span");
      nameWrap.className = "donut-legend-name";

      var dot = document.createElement("span");
      dot.className = "cat-dot";
      dot.style.backgroundColor = item.color;

      var nameText = document.createElement("span");
      nameText.textContent = item.category;

      nameWrap.appendChild(dot);
      nameWrap.appendChild(nameText);

      var valSpan = document.createElement("span");
      valSpan.className = "donut-legend-val";
      valSpan.textContent =
        global.PocketData.formatCurrency(item.amount) + " (" + item.percent.toFixed(1) + "%)";

      row.appendChild(nameWrap);
      row.appendChild(valSpan);
      legend.appendChild(row);
    });

    container.appendChild(svgWrap);
    container.appendChild(legend);
  }

  global.PocketCharts = {
    renderSpendingBreakdown: renderSpendingBreakdown,
    renderMonthlyBarChart: renderMonthlyBarChart,
    renderAnnualDonutChart: renderAnnualDonutChart
  };
})(window);
