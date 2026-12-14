/**
 * Zero-dependency Responsive SVG Charts for Jammu Rainfall Analytics
 * Supports hover tooltips, IMD color coding, trend lines, and moving averages.
 */
(function (root) {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, text = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (text !== null) node.textContent = text;
    return node;
  }

  function ensureTooltip() {
    let tip = document.getElementById("chart-tooltip");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "chart-tooltip";
      tip.className = "chart-tooltip";
      tip.style.display = "none";
      document.body.appendChild(tip);
    }
    return tip;
  }

  function attachHover(target, htmlContent) {
    const tip = ensureTooltip();
    target.style.cursor = "pointer";
    target.addEventListener("mouseenter", () => {
      tip.innerHTML = htmlContent;
      tip.style.display = "block";
    });
    target.addEventListener("mousemove", (e) => {
      const x = Math.min(window.innerWidth - 230, e.clientX + 14);
      const y = Math.max(12, e.clientY - 12);
      tip.style.left = `${x}px`;
      tip.style.top = `${y}px`;
    });
    target.addEventListener("mouseleave", () => {
      tip.style.display = "none";
    });
  }

  function niceMax(val) {
    if (val <= 0) return 100;
    const exp = Math.pow(10, Math.floor(Math.log10(val)));
    const frac = val / exp;
    let nice = 10;
    if (frac <= 1) nice = 1;
    else if (frac <= 2) nice = 2;
    else if (frac <= 2.5) nice = 2.5;
    else if (frac <= 5) nice = 5;
    return nice * exp;
  }

  /**
   * 1. Annual / Seasonal Rainfall Trend Chart (Bars + 5-yr MA + OLS Trend + Mean)
   */
  function renderTrendChart(container, summary, unitLabel = "mm") {
    container.innerHTML = "";
    if (!summary || !summary.series.length) return;

    const series = summary.series;
    const width = 820;
    const height = 330;
    const margin = { top: 28, right: 24, bottom: 48, left: 60 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    const maxVal = niceMax(Math.max(summary.max, ...summary.regression.predicted) * 1.08);
    const svg = el("svg", { viewBox: `0 0 ${width} ${height}`, class: "chart-svg" });

    // Gridlines & Y axis
    const ticks = 5;
    for (let i = 0; i <= ticks; i++) {
      const val = (maxVal / ticks) * i;
      const y = margin.top + plotH - (val / maxVal) * plotH;
      svg.appendChild(
        el("line", { x1: margin.left, y1: y, x2: width - margin.right, y2: y, stroke: "#e2e8f0", "stroke-width": 1 })
      );
      svg.appendChild(
        el("text", { x: margin.left - 8, y: y + 4, "text-anchor": "end", class: "axis-text" }, `${Math.round(val)}`)
      );
    }
    svg.appendChild(
      el("text", { x: 16, y: margin.top + plotH / 2, transform: `rotate(-90 16 ${margin.top + plotH / 2})`, "text-anchor": "middle", class: "axis-title" }, `Rainfall (${unitLabel})`)
    );

    const n = series.length;
    const step = plotW / n;
    const barW = Math.max(4, Math.min(22, step * 0.66));

    // Bars
    series.forEach((d, idx) => {
      const barH = (d.selectedValue / maxVal) * plotH;
      const x = margin.left + idx * step + (step - barW) / 2;
      const y = margin.top + plotH - barH;
      const rect = el("rect", {
        x, y, width: barW, height: Math.max(1, barH), rx: 2,
        fill: "#3b82f6", opacity: "0.78"
      });
      attachHover(
        rect,
        `<strong>${d.year}</strong><br>Rainfall: <b>${d.selectedValue} ${unitLabel}</b><br>Anomaly: ${d.anomalyPct >= 0 ? "+" : ""}${d.anomalyPct}% (${d.imd.label})<br>5-yr MA: ${d.ma5 ?? "—"}`
      );
      svg.appendChild(rect);

      // X labels every ~5 years or if few bars
      if (n <= 15 || idx % Math.ceil(n / 10) === 0 || idx === n - 1) {
        svg.appendChild(
          el("text", { x: x + barW / 2, y: height - 18, "text-anchor": "middle", class: "axis-text" }, String(d.year))
        );
      }
    });

    // Mean line
    const meanY = margin.top + plotH - (summary.mean / maxVal) * plotH;
    svg.appendChild(
      el("line", {
        x1: margin.left, y1: meanY, x2: width - margin.right, y2: meanY,
        stroke: "#0f766e", "stroke-width": 1.6, "stroke-dasharray": "5 4"
      })
    );

    // 5-year Moving Average polyline
    const maPoints = [];
    series.forEach((d, idx) => {
      if (d.ma5 !== null && d.ma5 !== undefined) {
        const cx = margin.left + idx * step + step / 2;
        const cy = margin.top + plotH - (d.ma5 / maxVal) * plotH;
        maPoints.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
      }
    });
    if (maPoints.length > 1) {
      svg.appendChild(
        el("polyline", {
          points: maPoints.join(" "),
          fill: "none", stroke: "#f59e0b", "stroke-width": 2.4
        })
      );
    }

    // Linear Regression trendline
    const pred = summary.regression.predicted;
    if (pred.length >= 2) {
      const x1 = margin.left + step / 2;
      const y1 = margin.top + plotH - (pred[0] / maxVal) * plotH;
      const x2 = margin.left + (n - 1) * step + step / 2;
      const y2 = margin.top + plotH - (pred[pred.length - 1] / maxVal) * plotH;
      svg.appendChild(
        el("line", {
          x1, y1, x2, y2,
          stroke: "#dc2626", "stroke-width": 2.2
        })
      );
    }

    container.appendChild(svg);

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    legend.innerHTML = `
      <span><i class="swatch" style="background:#3b82f6"></i>Observed (${unitLabel})</span>
      <span><i class="swatch" style="background:#f59e0b"></i>5-Yr Moving Avg</span>
      <span><i class="swatch" style="background:#dc2626"></i>OLS Trend (${summary.regression.slope >= 0 ? "+" : ""}${summary.regression.slope} mm/yr, p=${summary.regression.pValue})</span>
      <span><i class="swatch dashed" style="border-color:#0f766e"></i>Mean (${summary.mean} mm)</span>
    `;
    container.appendChild(legend);
  }

  /**
   * 2. Rainfall Anomaly % Chart (IMD Categories)
   */
  function renderAnomalyChart(container, summary) {
    container.innerHTML = "";
    if (!summary || !summary.series.length) return;

    const series = summary.series;
    const width = 820;
    const height = 300;
    const margin = { top: 24, right: 24, bottom: 44, left: 60 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    const absMax = Math.max(
      40,
      ...series.map((d) => Math.abs(d.anomalyPct))
    );
    const bound = Math.ceil(absMax / 10) * 10 + 10;

    const yFor = (pct) => margin.top + ((bound - pct) / (2 * bound)) * plotH;
    const zeroY = yFor(0);

    const svg = el("svg", { viewBox: `0 0 ${width} ${height}`, class: "chart-svg" });

    // Normal band shading (-20% to +20%)
    const bandTop = yFor(20);
    const bandBot = yFor(-20);
    svg.appendChild(
      el("rect", {
        x: margin.left, y: bandTop, width: plotW, height: bandBot - bandTop,
        fill: "#dcfce7", opacity: "0.45"
      })
    );

    // Y ticks
    [-bound, -20, 0, 20, bound].forEach((val) => {
      const y = yFor(val);
      svg.appendChild(
        el("line", {
          x1: margin.left, y1: y, x2: width - margin.right, y2: y,
          stroke: val === 0 ? "#475569" : "#cbd5e1",
          "stroke-width": val === 0 ? 1.4 : 1,
          "stroke-dasharray": Math.abs(val) === 20 ? "4 3" : ""
        })
      );
      svg.appendChild(
        el("text", { x: margin.left - 8, y: y + 4, "text-anchor": "end", class: "axis-text" }, `${val > 0 ? "+" : ""}${val}%`)
      );
    });

    const n = series.length;
    const step = plotW / n;
    const barW = Math.max(4, Math.min(22, step * 0.68));

    series.forEach((d, idx) => {
      const valY = yFor(d.anomalyPct);
      const y = Math.min(zeroY, valY);
      const h = Math.max(1.5, Math.abs(valY - zeroY));
      const x = margin.left + idx * step + (step - barW) / 2;

      const rect = el("rect", {
        x, y, width: barW, height: h, rx: 2, fill: d.imd.color
      });
      attachHover(
        rect,
        `<strong>${d.year} — ${d.imd.label}</strong><br>Departure: <b>${d.anomalyPct >= 0 ? "+" : ""}${d.anomalyPct}%</b><br>Rainfall: ${d.selectedValue} mm<br>Z-score: ${d.zScore}`
      );
      svg.appendChild(rect);

      if (n <= 15 || idx % Math.ceil(n / 10) === 0 || idx === n - 1) {
        svg.appendChild(
          el("text", { x: x + barW / 2, y: height - 16, "text-anchor": "middle", class: "axis-text" }, String(d.year))
        );
      }
    });

    container.appendChild(svg);

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    legend.innerHTML = `
      <span><i class="swatch" style="background:#1d4ed8"></i>Large Excess (≥+60%)</span>
      <span><i class="swatch" style="background:#0284c7"></i>Excess (+20% to +59%)</span>
      <span><i class="swatch" style="background:#15803d"></i>Normal (-19% to +19%)</span>
      <span><i class="swatch" style="background:#d97706"></i>Deficient (-20% to -59%)</span>
      <span><i class="swatch" style="background:#dc2626"></i>Large Deficient (≤-60%)</span>
    `;
    container.appendChild(legend);
  }

  /**
   * 3. Monthly Rainfall Climatology (Mean + SD whiskers)
   */
  function renderMonthlyChart(container, monthlyClim, highlightValues = null) {
    container.innerHTML = "";
    if (!monthlyClim || !monthlyClim.length) return;

    const width = 760;
    const height = 290;
    const margin = { top: 24, right: 20, bottom: 42, left: 56 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    const maxSeries = Math.max(
      ...monthlyClim.map((m) => m.mean + m.sd),
      ...(highlightValues ? highlightValues : [0])
    );
    const maxVal = niceMax(maxSeries * 1.08);
    const svg = el("svg", { viewBox: `0 0 ${width} ${height}`, class: "chart-svg" });

    for (let i = 0; i <= 5; i++) {
      const val = (maxVal / 5) * i;
      const y = margin.top + plotH - (val / maxVal) * plotH;
      svg.appendChild(
        el("line", { x1: margin.left, y1: y, x2: width - margin.right, y2: y, stroke: "#e2e8f0", "stroke-width": 1 })
      );
      svg.appendChild(
        el("text", { x: margin.left - 8, y: y + 4, "text-anchor": "end", class: "axis-text" }, `${Math.round(val)}`)
      );
    }

    const step = plotW / 12;
    const barW = highlightValues ? step * 0.34 : step * 0.56;

    monthlyClim.forEach((m, idx) => {
      const cx = margin.left + idx * step + step / 2;
      const meanH = (m.mean / maxVal) * plotH;
      const meanX = highlightValues ? cx - barW - 2 : cx - barW / 2;
      const meanY = margin.top + plotH - meanH;

      const rect = el("rect", {
        x: meanX, y: meanY, width: barW, height: Math.max(1, meanH), rx: 3,
        fill: "#0ea5e9", opacity: "0.85"
      });
      attachHover(
        rect,
        `<strong>${m.monthName} (Historical Mean)</strong><br>Mean: <b>${m.mean} mm</b><br>SD: ±${m.sd} mm (CV: ${m.cv}%)<br>Range: ${m.min} – ${m.max} mm`
      );
      svg.appendChild(rect);

      // SD whisker if not comparing single year
      if (!highlightValues) {
        const topVal = Math.min(maxVal, m.mean + m.sd);
        const botVal = Math.max(0, m.mean - m.sd);
        const yTop = margin.top + plotH - (topVal / maxVal) * plotH;
        const yBot = margin.top + plotH - (botVal / maxVal) * plotH;
        svg.appendChild(el("line", { x1: cx, y1: yTop, x2: cx, y2: yBot, stroke: "#1e293b", "stroke-width": 1.4 }));
        svg.appendChild(el("line", { x1: cx - 5, y1: yTop, x2: cx + 5, y2: yTop, stroke: "#1e293b", "stroke-width": 1.4 }));
      } else {
        const selVal = highlightValues[idx] || 0;
        const selH = (selVal / maxVal) * plotH;
        const selY = margin.top + plotH - selH;
        const selRect = el("rect", {
          x: cx + 2, y: selY, width: barW, height: Math.max(1, selH), rx: 3,
          fill: "#1d4ed8"
        });
        const dep = m.mean > 0 ? (((selVal - m.mean) / m.mean) * 100).toFixed(1) : "0.0";
        attachHover(
          selRect,
          `<strong>${m.monthName} (Selected Year)</strong><br>Observed: <b>${selVal} mm</b><br>Baseline Mean: ${m.mean} mm<br>Departure: ${Number(dep) >= 0 ? "+" : ""}${dep}%`
        );
        svg.appendChild(selRect);
      }

      svg.appendChild(
        el("text", { x: cx, y: height - 16, "text-anchor": "middle", class: "axis-text" }, m.shortName)
      );
    });

    container.appendChild(svg);

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    legend.innerHTML = highlightValues
      ? `<span><i class="swatch" style="background:#0ea5e9"></i>Historical Monthly Mean</span>
         <span><i class="swatch" style="background:#1d4ed8"></i>Selected Year Monthly Rainfall</span>`
      : `<span><i class="swatch" style="background:#0ea5e9"></i>Historical Mean (mm)</span>
         <span><i class="swatch" style="background:#1e293b"></i>±1 Standard Deviation</span>`;
    container.appendChild(legend);
  }

  /**
   * 4. Seasonal Contribution Donut/Bar Breakdown
   */
  function renderSeasonalBreakdown(container, records) {
    container.innerHTML = "";
    if (!records || !records.length) return;

    const avg = (fn) => records.reduce((s, r) => s + fn(r), 0) / records.length;
    const seasons = [
      { label: "Winter (JF)", val: avg((r) => r.winterJF), color: "#38bdf8" },
      { label: "Pre-Monsoon (MAM)", val: avg((r) => r.preMonsoonMAM), color: "#f59e0b" },
      { label: "Monsoon (JJAS)", val: avg((r) => r.monsoonJJAS), color: "#1d4ed8" },
      { label: "Post-Monsoon (OND)", val: avg((r) => r.postMonsoonOND), color: "#10b981" }
    ];
    const total = seasons.reduce((s, x) => s + x.val, 0) || 1;

    const barWrap = document.createElement("div");
    barWrap.className = "seasonal-stack";
    seasons.forEach((s) => {
      const pct = (s.val / total) * 100;
      const seg = document.createElement("div");
      seg.className = "seasonal-seg";
      seg.style.width = `${pct.toFixed(2)}%`;
      seg.style.background = s.color;
      seg.title = `${s.label}: ${s.val.toFixed(1)} mm (${pct.toFixed(1)}%)`;
      barWrap.appendChild(seg);
    });
    container.appendChild(barWrap);

    const grid = document.createElement("div");
    grid.className = "seasonal-cards";
    seasons.forEach((s) => {
      const pct = (s.val / total) * 100;
      const card = document.createElement("div");
      card.className = "seasonal-mini";
      card.innerHTML = `
        <div class="seasonal-dot" style="background:${s.color}"></div>
        <div>
          <div class="seasonal-name">${s.label}</div>
          <div class="seasonal-val">${s.val.toFixed(1)} mm <span>(${pct.toFixed(1)}%)</span></div>
        </div>
      `;
      grid.appendChild(card);
    });
    container.appendChild(grid);
  }

  /**
   * 5. Decade-wise Mean & CV% Chart
   */
  function renderDecadeChart(container, decades) {
    container.innerHTML = "";
    if (!decades || !decades.length) return;

    const width = 760;
    const height = 285;
    const margin = { top: 24, right: 56, bottom: 42, left: 56 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    const maxMean = niceMax(Math.max(...decades.map((d) => d.mean)) * 1.15);
    const maxCv = niceMax(Math.max(...decades.map((d) => d.cv), 40) * 1.15);

    const svg = el("svg", { viewBox: `0 0 ${width} ${height}`, class: "chart-svg" });

    for (let i = 0; i <= 5; i++) {
      const valM = (maxMean / 5) * i;
      const valC = (maxCv / 5) * i;
      const y = margin.top + plotH - (i / 5) * plotH;
      svg.appendChild(el("line", { x1: margin.left, y1: y, x2: width - margin.right, y2: y, stroke: "#e2e8f0", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: margin.left - 8, y: y + 4, "text-anchor": "end", class: "axis-text" }, `${Math.round(valM)}`));
      svg.appendChild(el("text", { x: width - margin.right + 8, y: y + 4, "text-anchor": "start", class: "axis-text" }, `${Math.round(valC)}%`));
    }

    const step = plotW / decades.length;
    const barW = Math.min(54, step * 0.48);
    const cvPts = [];

    decades.forEach((d, idx) => {
      const cx = margin.left + idx * step + step / 2;
      const barH = (d.mean / maxMean) * plotH;
      const barY = margin.top + plotH - barH;
      const rect = el("rect", {
        x: cx - barW / 2, y: barY, width: barW, height: Math.max(2, barH), rx: 4,
        fill: "#60a5fa", opacity: "0.85"
      });
      attachHover(
        rect,
        `<strong>${d.decadeLabel} (${d.yearsCount} yrs)</strong><br>Mean: <b>${d.mean} mm</b><br>SD: ${d.sd} mm<br>CV: <b>${d.cv}%</b><br>Monsoon Share: ${d.monsoonSharePct}%`
      );
      svg.appendChild(rect);

      const cvY = margin.top + plotH - (d.cv / maxCv) * plotH;
      cvPts.push(`${cx.toFixed(1)},${cvY.toFixed(1)}`);

      svg.appendChild(el("text", { x: cx, y: height - 16, "text-anchor": "middle", class: "axis-text" }, d.decadeLabel));
    });

    if (cvPts.length > 1) {
      svg.appendChild(el("polyline", { points: cvPts.join(" "), fill: "none", stroke: "#dc2626", "stroke-width": 2.5 }));
    }

    decades.forEach((d, idx) => {
      const cx = margin.left + idx * step + step / 2;
      const cvY = margin.top + plotH - (d.cv / maxCv) * plotH;
      const dot = el("circle", { cx, cy: cvY, r: 5, fill: "#dc2626", stroke: "#ffffff", "stroke-width": 1.5 });
      attachHover(dot, `<strong>${d.decadeLabel}</strong><br>Coefficient of Variation (CV): <b>${d.cv}%</b>`);
      svg.appendChild(dot);
    });

    container.appendChild(svg);

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    legend.innerHTML = `
      <span><i class="swatch" style="background:#60a5fa"></i>Decade Mean Rainfall (mm, left axis)</span>
      <span><i class="swatch" style="background:#dc2626"></i>Decade Coefficient of Variation CV (%, right axis)</span>
    `;
    container.appendChild(legend);
  }

  /**
   * 6. 3-Set Interactive Venn Diagram SVG (UFDDPC102 Unit 2)
   */
  function renderVennDiagramSVG(container, vennData) {
    container.innerHTML = "";
    if (!vennData) return;

    const w = 520;
    const h = 360;
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, class: "chart-svg" });

    // Universal Set Rectangle U
    svg.appendChild(
      el("rect", {
        x: 12, y: 12, width: w - 24, height: h - 24, rx: 12,
        fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": 1.6
      })
    );
    svg.appendChild(
      el("text", { x: 24, y: 34, class: "axis-title" }, `Universal Set U = ${vennData.totalU} Years (1981–2025)`)
    );

    // Three overlapping circles: A (top-left), B (top-right), C (bottom-center)
    const circles = [
      { cx: 195, cy: 145, r: 95, fill: "#ef4444", stroke: "#dc2626", label: `A (|A|=${vennData.counts.A})`, lx: 115, ly: 66 },
      { cx: 315, cy: 145, r: 95, fill: "#3b82f6", stroke: "#1d4ed8", label: `B (|B|=${vennData.counts.B})`, lx: 395, ly: 66 },
      { cx: 255, cy: 235, r: 95, fill: "#f59e0b", stroke: "#d97706", label: `C (|C|=${vennData.counts.C})`, lx: 392, ly: 295 }
    ];

    circles.forEach((c) => {
      svg.appendChild(
        el("circle", {
          cx: c.cx, cy: c.cy, r: c.r,
          fill: c.fill, "fill-opacity": "0.14",
          stroke: c.stroke, "stroke-width": 2.2
        })
      );
      svg.appendChild(
        el("text", { x: c.lx, y: c.ly, "text-anchor": "middle", fill: c.stroke, "font-size": 13, "font-weight": 700 }, c.label)
      );
    });

    const regions = [
      { x: 155, y: 125, count: vennData.counts.onlyA, title: "Only A (Non-Normal, Pre-2003, High Rainy Days)", years: vennData.regions.onlyA },
      { x: 355, y: 125, count: vennData.counts.onlyB, title: "Only B (Normal, ≥2003, High Rainy Days)", years: vennData.regions.onlyB },
      { x: 255, y: 285, count: vennData.counts.onlyC, title: "Only C (Normal, Pre-2003, Low Rainy Days)", years: vennData.regions.onlyC },
      { x: 255, y: 118, count: vennData.counts.AB_notC, title: "A ∩ B \\ C", years: vennData.regions.AB_notC },
      { x: 196, y: 205, count: vennData.counts.AC_notB, title: "A ∩ C \\ B", years: vennData.regions.AC_notB },
      { x: 314, y: 205, count: vennData.counts.BC_notA, title: "B ∩ C \\ A", years: vennData.regions.BC_notA },
      { x: 255, y: 178, count: vennData.counts.ABC, title: "A ∩ B ∩ C", years: vennData.regions.ABC },
      { x: 75, y: 318, count: vennData.counts.outside, title: "(A ∪ B ∪ C)' — Normal Pre-2003 & High Rainy Days", years: vennData.regions.outside }
    ];

    regions.forEach((reg) => {
      const grp = el("g");
      const badge = el("circle", { cx: reg.x, cy: reg.y - 4, r: 15, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 1 });
      const txt = el("text", { x: reg.x, y: reg.y + 1, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#0f172a" }, String(reg.count));
      grp.appendChild(badge);
      grp.appendChild(txt);
      attachHover(
        grp,
        `<strong>${reg.title}</strong><br>Count: <b>${reg.count} years</b><br>Years: ${reg.years.length ? reg.years.join(", ") : "None"}`
      );
      svg.appendChild(grp);
    });

    svg.appendChild(
      el("text", { x: 100, y: 322, "font-size": 11, fill: "#475569" }, "Outside (Normal, Pre-2003, ≥Median Rainy Days)")
    );

    container.appendChild(svg);
  }

  /**
   * 7. Interactive Boolean Switching Circuit SVG (UFDDPC102 Unit 2)
   */
  function renderSwitchingCircuitSVG(container, logicState) {
    container.innerHTML = "";
    if (!logicState) return;

    const w = 740;
    const h = 300;
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, class: "chart-svg" });

    function drawSwitch(x, y, label, isClosed, color = "#15803d") {
      // Terminals
      svg.appendChild(el("circle", { cx: x, cy: y, r: 4, fill: "#334155" }));
      svg.appendChild(el("circle", { cx: x + 52, cy: y, r: 4, fill: "#334155" }));
      // Blade
      svg.appendChild(
        el("line", {
          x1: x, y1: y,
          x2: x + 52, y2: isClosed ? y : y - 16,
          stroke: isClosed ? color : "#94a3b8",
          "stroke-width": 3,
          "stroke-linecap": "round"
        })
      );
      svg.appendChild(
        el("text", {
          x: x + 26, y: y + 18, "text-anchor": "middle",
          "font-size": 12, "font-weight": 700,
          fill: isClosed ? color : "#64748b"
        }, `${label}=${isClosed ? 1 : 0}`)
      );
    }

    function drawBulb(cx, cy, label, isOn, onColor) {
      svg.appendChild(
        el("circle", {
          cx, cy, r: 16,
          fill: isOn ? onColor : "#e2e8f0",
          stroke: isOn ? "#0f172a" : "#94a3b8",
          "stroke-width": 2
        })
      );
      svg.appendChild(
        el("text", {
          x: cx, y: cy + 4, "text-anchor": "middle",
          "font-size": 10, "font-weight": 700,
          fill: isOn ? "#ffffff" : "#475569"
        }, isOn ? "ON" : "OFF")
      );
      svg.appendChild(
        el("text", { x: cx + 24, y: cy + 4, "font-size": 12, "font-weight": 700, fill: "#0f172a" }, label)
      );
    }

    const { P, Q, R } = logicState.inputs;
    const { droughtSwitch, floodWatchSwitch, normalSwitch } = logicState.outputs;

    // Power rail left
    svg.appendChild(el("line", { x1: 35, y1: 36, x2: 35, y2: 265, stroke: "#0f172a", "stroke-width": 3 }));
    svg.appendChild(el("text", { x: 18, y: 24, "font-size": 11, "font-weight": 700, fill: "#0f172a" }, "+VCC"));

    // Branch 1: Drought Switch (Series: P AND NOT Q)
    const y1 = 55;
    svg.appendChild(el("text", { x: 52, y: y1 - 18, "font-size": 12, "font-weight": 700, fill: "#d97706" }, "Branch 1 (Series AND): S₁ = P ∧ ¬Q"));
    svg.appendChild(el("line", { x1: 35, y1, x2: 110, y2: y1, stroke: "#475569", "stroke-width": 2 }));
    drawSwitch(110, y1, "P", P, "#d97706");
    svg.appendChild(el("line", { x1: 162, y1, x2: 230, y2: y1, stroke: "#475569", "stroke-width": 2 }));
    drawSwitch(230, y1, "¬Q", !Q, "#d97706");
    svg.appendChild(el("line", { x1: 282, y1, x2: 515, y2: y1, stroke: droughtSwitch ? "#d97706" : "#475569", "stroke-width": 2.4 }));
    drawBulb(530, y1, "Drought Watch", droughtSwitch, "#d97706");

    // Branch 2: Flood Watch Switch (Parallel-Series: Q OR (R AND NOT P))
    const y2Top = 128;
    const y2Bot = 178;
    const y2Mid = 152;
    svg.appendChild(el("text", { x: 52, y: y2Top - 16, "font-size": 12, "font-weight": 700, fill: "#1d4ed8" }, "Branch 2 (Parallel OR + Series AND): S₂ = Q ∨ (R ∧ ¬P)"));
    svg.appendChild(el("line", { x1: 35, y1: y2Mid, x2: 85, y2: y2Mid, stroke: "#475569", "stroke-width": 2 }));
    svg.appendChild(el("line", { x1: 85, y1: y2Top, x2: 85, y2: y2Bot, stroke: "#475569", "stroke-width": 2 }));
    // Upper parallel leg: Q
    svg.appendChild(el("line", { x1: 85, y1: y2Top, x2: 170, y2: y2Top, stroke: "#475569", "stroke-width": 2 }));
    drawSwitch(170, y2Top, "Q", Q, "#1d4ed8");
    svg.appendChild(el("line", { x1: 222, y1: y2Top, x2: 370, y2: y2Top, stroke: "#475569", "stroke-width": 2 }));
    // Lower parallel leg: R AND NOT P
    svg.appendChild(el("line", { x1: 85, y1: y2Bot, x2: 120, y2: y2Bot, stroke: "#475569", "stroke-width": 2 }));
    drawSwitch(120, y2Bot, "R", R, "#1d4ed8");
    svg.appendChild(el("line", { x1: 172, y1: y2Bot, x2: 245, y2: y2Bot, stroke: "#475569", "stroke-width": 2 }));
    drawSwitch(245, y2Bot, "¬P", !P, "#1d4ed8");
    svg.appendChild(el("line", { x1: 297, y1: y2Bot, x2: 370, y2: y2Bot, stroke: "#475569", "stroke-width": 2 }));
    // Rejoin parallel
    svg.appendChild(el("line", { x1: 370, y1: y2Top, x2: 370, y2: y2Bot, stroke: "#475569", "stroke-width": 2 }));
    svg.appendChild(el("line", { x1: 370, y1: y2Mid, x2: 515, y2: y2Mid, stroke: floodWatchSwitch ? "#1d4ed8" : "#475569", "stroke-width": 2.4 }));
    drawBulb(530, y2Mid, "Flood / Monsoon Watch", floodWatchSwitch, "#1d4ed8");

    // Branch 3: Normal Operations (Series: NOT P AND NOT Q)
    const y3 = 250;
    svg.appendChild(el("text", { x: 52, y: y3 - 18, "font-size": 12, "font-weight": 700, fill: "#15803d" }, "Branch 3 (Series AND): S₃ = ¬P ∧ ¬Q"));
    svg.appendChild(el("line", { x1: 35, y1: y3, x2: 110, y2: y3, stroke: "#475569", "stroke-width": 2 }));
    drawSwitch(110, y3, "¬P", !P, "#15803d");
    svg.appendChild(el("line", { x1: 162, y1: y3, x2: 230, y2: y3, stroke: "#475569", "stroke-width": 2 }));
    drawSwitch(230, y3, "¬Q", !Q, "#15803d");
    svg.appendChild(el("line", { x1: 282, y1: y3, x2: 515, y2: y3, stroke: normalSwitch ? "#15803d" : "#475569", "stroke-width": 2.4 }));
    drawBulb(530, y3, "Normal Baseline", normalSwitch, "#15803d");

    container.appendChild(svg);
  }

  /**
   * 8. TSP Weighted Graph Diagram SVG for Jammu Stations (UFDDPC102 Unit 3)
   */
  function renderTSPGraphSVG(container, tspData, tourIndices, tourColor = "#1d4ed8") {
    container.innerHTML = "";
    if (!tspData) return;

    const w = 420;
    const h = 305;
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, class: "chart-svg" });

    svg.appendChild(
      el("rect", { x: 8, y: 8, width: w - 16, height: h - 16, rx: 10, fill: "#f8fafc", stroke: "#e2e8f0", "stroke-width": 1.2 })
    );

    const st = tspData.stations;
    const mat = tspData.matrix;

    // Draw all complete-graph background edges faintly
    for (let i = 0; i < st.length; i++) {
      for (let j = i + 1; j < st.length; j++) {
        svg.appendChild(
          el("line", {
            x1: st[i].x, y1: st[i].y, x2: st[j].x, y2: st[j].y,
            stroke: "#cbd5e1", "stroke-width": 1.2, "stroke-dasharray": "3 3"
          })
        );
      }
    }

    // Highlight active TSP tour edges
    for (let k = 0; k < tourIndices.length - 1; k++) {
      const u = tourIndices[k];
      const v = tourIndices[k + 1];
      const dist = mat[u][v];
      svg.appendChild(
        el("line", {
          x1: st[u].x, y1: st[u].y, x2: st[v].x, y2: st[v].y,
          stroke: tourColor, "stroke-width": 3.2
        })
      );
      const mx = (st[u].x + st[v].x) / 2;
      const my = (st[u].y + st[v].y) / 2;
      svg.appendChild(el("rect", { x: mx - 18, y: my - 10, width: 36, height: 18, rx: 4, fill: "#ffffff", stroke: tourColor, "stroke-width": 1 }));
      svg.appendChild(
        el("text", { x: mx, y: my + 3, "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: tourColor }, `${dist} km`)
      );
    }

    // Nodes
    st.forEach((node, idx) => {
      const isStart = idx === tourIndices[0];
      const circle = el("circle", {
        cx: node.x, cy: node.y, r: isStart ? 15 : 12,
        fill: isStart ? tourColor : "#0f172a",
        stroke: "#ffffff", "stroke-width": 2.5
      });
      attachHover(circle, `<strong>${node.name}</strong>${isStart ? "<br>(Start / Return Hub)" : ""}`);
      svg.appendChild(circle);
      svg.appendChild(
        el("text", { x: node.x, y: node.y + 4, "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: "#ffffff" }, String(idx + 1))
      );
      svg.appendChild(
        el("text", {
          x: node.x, y: node.y + (idx === 3 ? 27 : -19),
          "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#0f172a"
        }, node.name)
      );
    });

    container.appendChild(svg);
  }

  root.JammuCharts = {
    renderTrendChart,
    renderAnomalyChart,
    renderMonthlyChart,
    renderSeasonalBreakdown,
    renderDecadeChart,
    renderVennDiagramSVG,
    renderSwitchingCircuitSVG,
    renderTSPGraphSVG
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
