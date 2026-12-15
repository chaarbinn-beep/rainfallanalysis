/**
 * Application Controller for Jammu Rainfall Mathematical Framework
 */
(function () {
  "use strict";

  const M = window.JammuMath;
  const DS = window.JammuDecisionSupport;
  const M102 = window.JammuMath102;
  const C = window.JammuCharts;

  let activeDataset = {
    label: "Jammu, J&K (ERA5 Verified, 1981–2025)",
    annual: window.JAMMU_RAINFALL_DATASET.annual,
    metadata: window.JAMMU_RAINFALL_DATASET.metadata
  };

  function $(id) {
    return document.getElementById(id);
  }

  function setupTabs() {
    const btns = document.querySelectorAll(".tab-btn");
    const panels = document.querySelectorAll(".tab-panel");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        btns.forEach((b) => b.classList.remove("active"));
        panels.forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        $(target).classList.add("active");
      });
    });
  }

  function renderTopMeta() {
    const recs = activeDataset.annual;
    const minY = recs[0].year;
    const maxY = recs[recs.length - 1].year;
    $("dataset-pill").textContent = `${activeDataset.label} · ${recs.length} Years (${minY}–${maxY})`;
  }

  function renderKPIs() {
    const recs = activeDataset.annual;
    const exec = DS.generateExecutiveFindings(recs);
    const full = exec.full;

    $("overview-kpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Mean (x̄) &amp; Median</div>
        <div class="kpi-value">${full.mean} mm</div>
        <div class="kpi-note">Median: ${full.median} mm (n=${full.count})</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Std. Dev. (s) &amp; CV</div>
        <div class="kpi-value">${full.cv}%</div>
        <div class="kpi-note">s = ±${full.sd} mm | s² = ${full.variance}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Seasonality (PCI)</div>
        <div class="kpi-value">${full.pci}</div>
        <div class="kpi-note">${full.pciClassification} (${full.monsoonSharePct}% JJAS)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Range (Max − Min)</div>
        <div class="kpi-value">${full.range} mm</div>
        <div class="kpi-note">${full.driestYear.year} (${full.driestYear.value}) → ${full.wettestYear.year} (${full.wettestYear.value})</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Trend (OLS &amp; MK)</div>
        <div class="kpi-value">${full.regression.slope >= 0 ? "+" : ""}${full.regression.slope} mm/yr</div>
        <div class="kpi-note">p = ${full.regression.pValue} | Sen = ${full.mannKendall.senSlope} mm/yr</div>
      </div>
    `;
  }

  function renderWorkedMathTab() {
    const recs = activeDataset.annual;
    const year = Number($("math-year-select").value) || recs[recs.length - 1].year;
    const worked = M102.workedFormulasForYear(recs, year);

    $("worked-formulas-list").innerHTML = worked.steps
      .map(
        (st) => `
        <div class="worked-card">
          <div class="worked-title">${st.title}</div>
          <div class="worked-eq">Formula: ${st.formula}</div>
          <div class="worked-sub">Substitution: ${st.substitution}</div>
          <div class="worked-res">Result = ${st.result}</div>
        </div>`
      )
      .join("");

    const est = M102.estimationAnalysis(recs, year);
    $("estimation-panel").innerHTML = `
      <div class="worked-card">
        <div class="worked-title">1. Midrange Estimation vs. Exact Mean</div>
        <div class="worked-eq">Midrange ≈ (Min + Max) / 2</div>
        <div class="worked-sub">(${est.minVal} + ${est.maxVal}) / 2 = ${est.midrangeEstimate} mm (Exact Mean = ${est.exactMean} mm)</div>
        <div class="worked-res">Estimation Error = |${est.midrangeEstimate} − ${est.exactMean}| / ${est.exactMean} × 100 = ${est.midrangeErrorPct}%</div>
      </div>
      <div class="worked-card">
        <div class="worked-title">2. IMD Normal Band Estimation (±20% Rule)</div>
        <div class="worked-eq">Normal Band = [0.80 × x̄, 1.20 × x̄]</div>
        <div class="worked-res">[${est.normalBand.low} mm, ${est.normalBand.high} mm]</div>
      </div>
      <div class="worked-card">
        <div class="worked-title">3. Monsoon Rule-of-Thumb Estimate (${est.selectedYear})</div>
        <div class="worked-eq">Estimated Annual ≈ Monsoon(JJAS) / 0.60</div>
        <div class="worked-sub">${est.selectedMonsoon} / 0.60 = ${est.ruleOfThumbAnnualEst} mm vs. Actual ${est.selectedAnnual} mm</div>
        <div class="worked-res">Relative Error = ${est.thumbErrorPct}%</div>
      </div>
    `;

    $("reasoning-panel").innerHTML = `
      <div class="qa-box" style="margin-bottom:12px;">
        <h4>Inductive Reasoning (Observations → General Rule)</h4>
        <p>By examining <strong>${worked.n} individual years (${recs[0].year}–${recs[recs.length - 1].year})</strong>, we induce a general pattern for Jammu: annual rainfall exhibits a CV of <strong>${worked.cv}%</strong>, Monsoon accounts for ~<strong>61.57%</strong>, and linear/Mann–Kendall slopes indicate a downward tendency of <strong>${worked.regression.slope} mm/yr</strong>.</p>
      </div>
      <div class="qa-box">
        <h4>Deductive Reasoning (General IMD Law → Specific Year Proof)</h4>
        <p><strong>Rule:</strong> If Anomaly % ≤ −20%, the year is Deficient; if ≥ +20%, Excess.<br>
        <strong>Case (${worked.year}):</strong> Observed = <strong>${worked.yearTotal} mm</strong>, Anomaly = <strong>${worked.anomalyPct >= 0 ? "+" : ""}${worked.anomalyPct}%</strong>.<br>
        <strong>Deduction:</strong> Therefore, ${worked.year} is strictly deduced as <strong>${worked.imd.label} (${worked.imd.code})</strong>.</p>
      </div>
    `;
  }

  function renderTrendsAndVennTab() {
    const recs = activeDataset.annual;
    const exec = DS.generateExecutiveFindings(recs);
    const full = exec.full;

    $("overview-qa").innerHTML = exec.questions
      .map((q) => `<div class="qa-box"><h4>${q.question}</h4><p>${q.answer}</p></div>`)
      .join("");

    C.renderTrendChart($("chart-overview-trend"), full, "mm");
    C.renderAnomalyChart($("chart-overview-anomaly"), full);
    C.renderMonthlyChart($("chart-overview-monthly"), M.monthlyClimatology(recs));
    C.renderSeasonalBreakdown($("chart-overview-seasonal"), recs);
    C.renderDecadeChart($("chart-overview-decades"), exec.decades);

    const venn = M102.computeVennAnalysis(recs);
    C.renderVennDiagramSVG($("venn-svg-container"), venn);

    $("venn-definitions").innerHTML = `
      <div class="formula-box" style="margin-bottom:0;">
        <strong>Set A:</strong> ${venn.definitions.A} → |A| = ${venn.counts.A}<br>
        <strong>Set B:</strong> ${venn.definitions.B} → |B| = ${venn.counts.B}<br>
        <strong>Set C:</strong> ${venn.definitions.C} → |C| = ${venn.counts.C}
      </div>
    `;

    $("venn-insight-panel").innerHTML = `
      <div class="qa-box" style="margin-bottom:12px;">
        <h4>Recent Drying &amp; Fewer Rainy Days (B ∩ C)</h4>
        <p><strong>${venn.counts.BC_notA + venn.counts.ABC} out of ${venn.counts.B} years</strong> in the recent era (${venn.cutoffYear}–${recs[recs.length - 1].year}) experienced below-median rainy days (&lt; ${venn.medianRainy} days/yr).</p>
      </div>
      <div class="qa-box" style="margin-bottom:12px;">
        <h4>Abnormal Departures in Recent vs. Earlier Years (A ∩ B)</h4>
        <p>Out of <strong>${venn.counts.A} non-normal years</strong> (≥ ±20% departure), <strong>${venn.counts.interAB}</strong> occurred in ${venn.cutoffYear}–${recs[recs.length - 1].year} and <strong>${venn.counts.A - venn.counts.interAB}</strong> occurred earlier.</p>
      </div>
      <div class="qa-box">
        <h4>Stable Baseline Years Outside All Risk Sets</h4>
        <p><strong>${venn.counts.outside} years</strong> were simultaneously Normal in total rainfall, occurred before ${venn.cutoffYear}, and had at least the median number of rainy days.</p>
      </div>
    `;
  }

  function renderExplorerAndScheduleTab() {
    const recs = activeDataset.annual;
    const selectedYear = Number($("exp-year").value);
    const selectedScope = $("exp-scope").value;
    const selectedMonth = $("exp-month").value;
    const yearRec = recs.find((r) => r.year === selectedYear) || recs[recs.length - 1];

    let seriesValues = [];
    let observedVal = 0;
    let periodLabel = "";
    let summary = null;

    if (selectedMonth !== "ALL") {
      const mNum = Number(selectedMonth);
      const monthRecs = M.extractMonthSeries(recs, mNum);
      summary = M.summarizeAnnualRecords(monthRecs, "selectedMonthValue");
      seriesValues = monthRecs.map((r) => r.selectedMonthValue);
      observedVal = yearRec.months[mNum - 1] || 0;
      periodLabel = `${M.MONTH_NAMES[mNum - 1]} ${selectedYear}`;
    } else {
      const scopeLabels = {
        annualMm: "Annual",
        monsoonJJAS: "Monsoon (JJAS)",
        winterJF: "Winter (JF)",
        preMonsoonMAM: "Pre-Monsoon (MAM)",
        postMonsoonOND: "Post-Monsoon (OND)"
      };
      summary = M.summarizeAnnualRecords(recs, selectedScope);
      seriesValues = recs.map((r) => r[selectedScope]);
      observedVal = yearRec[selectedScope];
      periodLabel = `${scopeLabels[selectedScope]} ${selectedYear}`;
    }

    const ev = DS.evaluateObservation({ observedMm: observedVal, baselineSeries: seriesValues, periodLabel });
    $("explorer-decision-panel").innerHTML = `
      <span class="status-badge" style="background:${ev.imd.color}">${ev.imd.label} (${ev.imd.code})</span>
      <h3 style="margin:4px 0 8px;">${ev.headline}</h3>
      <div class="math-proof-grid">
        ${ev.mathProof.map((p) => `<div class="proof-item"><div class="p-label">${p.label}</div><div class="p-val">${p.value}</div></div>`).join("")}
      </div>
      <strong>Evidence-Based Planning Support:</strong>
      <ul class="action-list">${ev.actions.map((a) => `<li>${a}</li>`).join("")}</ul>
    `;

    C.renderTrendChart($("chart-explorer-trend"), summary, "mm");
    const monthlyClim = M.monthlyClimatology(recs);
    C.renderMonthlyChart($("chart-explorer-monthly"), monthlyClim, yearRec.months);

    $("explorer-month-table").innerHTML = monthlyClim
      .map((clim, idx) => {
        const obs = yearRec.months[idx] || 0;
        const dep = M.computeAnomalyPct(obs, clim.mean);
        const imd = M.classifyIMDAnomaly(dep);
        return `
          <tr>
            <td>${clim.monthName}</td>
            <td class="num"><strong>${obs.toFixed(1)}</strong></td>
            <td class="num">${clim.mean.toFixed(1)}</td>
            <td class="num">${clim.sd.toFixed(1)}</td>
            <td class="num">${clim.cv.toFixed(1)}%</td>
            <td class="num" style="color:${imd.color};font-weight:600">${dep >= 0 ? "+" : ""}${dep.toFixed(1)}%</td>
            <td><span style="color:${imd.color};font-weight:600">${imd.label}</span></td>
          </tr>
        `;
      })
      .join("");

    const sched = M102.buildWaterSchedulingModel(recs);
    $("schedule-month-table").innerHTML = sched.monthlyPlan
      .map(
        (m) => `
      <tr>
        <td><strong>${m.monthName}</strong></td>
        <td class="num">${m.meanMm.toFixed(1)}</td>
        <td class="num">${m.cvPct.toFixed(1)}%</td>
        <td><span style="color:${m.slotColor};font-weight:700">${m.phase}</span></td>
        <td>${m.drainMaint}</td>
        <td>${m.harvesting}</td>
        <td>${m.irrigation}</td>
      </tr>`
      )
      .join("");
  }

  function renderComparison() {
    const recs = activeDataset.annual;
    const minA = Math.min(Number($("cmp-a-start").value), Number($("cmp-a-end").value));
    const maxA = Math.max(Number($("cmp-a-start").value), Number($("cmp-a-end").value));
    const minB = Math.min(Number($("cmp-b-start").value), Number($("cmp-b-end").value));
    const maxB = Math.max(Number($("cmp-b-start").value), Number($("cmp-b-end").value));
    const metric = $("cmp-metric").value;

    const recsA = recs.filter((r) => r.year >= minA && r.year <= maxA);
    const recsB = recs.filter((r) => r.year >= minB && r.year <= maxB);
    const cmp = M.comparePeriods(recsA, recsB, `${minA}–${maxA}`, `${minB}–${maxB}`, metric);
    if (!cmp) return;

    $("cmp-table-head").innerHTML = `
      <tr>
        <th>Mathematical Parameter</th>
        <th class="num">${cmp.labelA} (${cmp.statsA.count} yrs)</th>
        <th class="num">${cmp.labelB} (${cmp.statsB.count} yrs)</th>
        <th class="num">Absolute Change (B − A)</th>
        <th class="num">% Change ((B − A)/A × 100)</th>
      </tr>
    `;

    $("cmp-table-body").innerHTML = cmp.rows
      .map((row) => {
        const cls = row.absChange > 0 ? "delta-pos" : row.absChange < 0 ? "delta-neg" : "";
        const sign = row.absChange > 0 ? "+" : "";
        const pctStr = row.pctChange === null ? "—" : `${row.pctChange > 0 ? "+" : ""}${row.pctChange}%`;
        return `
          <tr>
            <td><strong>${row.metric}</strong> <span style="color:#64748b">(${row.unit})</span></td>
            <td class="num">${row.valA}</td>
            <td class="num">${row.valB}</td>
            <td class="num ${cls}">${sign}${row.absChange}</td>
            <td class="num ${cls}">${pctStr}</td>
          </tr>
        `;
      })
      .join("");

    const sumA = DS.evaluatePeriodSummary(cmp.statsA, cmp.labelA);
    const sumB = DS.evaluatePeriodSummary(cmp.statsB, cmp.labelB);
    $("cmp-findings").innerHTML = `
      <div class="qa-box"><h4>Period A: ${cmp.labelA}</h4><ul class="action-list">${sumA.findings.map((f) => `<li>${f}</li>`).join("")}</ul></div>
      <div class="qa-box"><h4>Period B: ${cmp.labelB}</h4><ul class="action-list">${sumB.findings.map((f) => `<li>${f}</li>`).join("")}</ul></div>
    `;
    C.renderTrendChart($("chart-cmp-a"), cmp.statsA, "mm");
    C.renderTrendChart($("chart-cmp-b"), cmp.statsB, "mm");
  }

  function runObservationCheck() {
    const recs = activeDataset.annual;
    const target = $("chk-target").value;
    const observedMm = Number($("chk-value").value);

    if (!Number.isFinite(observedMm) || observedMm < 0) {
      $("chk-result").innerHTML = `<p style="color:#dc2626">Please enter a valid non-negative rainfall amount in mm.</p>`;
      return;
    }

    let series = [];
    let label = "";
    if (target.startsWith("month_")) {
      const mNum = Number(target.split("_")[1]);
      series = recs.map((r) => r.months[mNum - 1] || 0);
      label = `Observed ${M.MONTH_NAMES[mNum - 1]}`;
    } else {
      const mapLabel = {
        annualMm: "Observed Annual",
        monsoonJJAS: "Observed Monsoon (JJAS)",
        winterJF: "Observed Winter (JF)",
        preMonsoonMAM: "Observed Pre-Monsoon (MAM)",
        postMonsoonOND: "Observed Post-Monsoon (OND)"
      };
      series = recs.map((r) => r[target]);
      label = mapLabel[target] || "Observed Period";
    }

    const ev = DS.evaluateObservation({ observedMm, baselineSeries: series, periodLabel: label });
    $("chk-result").innerHTML = `
      <div class="status-panel">
        <span class="status-badge" style="background:${ev.imd.color}">${ev.imd.label} (${ev.imd.code})</span>
        <h3 style="margin:4px 0 8px;">${ev.headline}</h3>
        <div class="math-proof-grid">
          ${ev.mathProof.map((p) => `<div class="proof-item"><div class="p-label">${p.label}</div><div class="p-val">${p.value}</div></div>`).join("")}
        </div>
        <strong>Transparent Planning Guidance:</strong>
        <ul class="action-list">${ev.actions.map((a) => `<li>${a}</li>`).join("")}</ul>
      </div>
    `;
  }

  function populateSelectors() {
    const recs = activeDataset.annual;
    const years = recs.map((r) => r.year);
    const minY = years[0];
    const maxY = years[years.length - 1];

    const revYearOpts = years.slice().reverse().map((y) => `<option value="${y}">${y}</option>`).join("");
    $("math-year-select").innerHTML = revYearOpts;
    $("math-year-select").value = years.includes(2009) ? "2009" : String(maxY);

    $("exp-year").innerHTML = revYearOpts;
    $("exp-year").value = String(maxY);

    $("exp-month").innerHTML =
      `<option value="ALL">All Months (Full Year / Season)</option>` +
      M.MONTH_NAMES.map((name, i) => `<option value="${i + 1}">${name}</option>`).join("");

    const makeOpts = (sel, defVal) => {
      sel.innerHTML = years.map((y) => `<option value="${y}">${y}</option>`).join("");
      sel.value = String(defVal);
    };
    const midIdx = Math.floor(years.length / 2);
    makeOpts($("cmp-a-start"), minY);
    makeOpts($("cmp-a-end"), years[Math.max(0, midIdx - 1)]);
    makeOpts($("cmp-b-start"), years[midIdx]);
    makeOpts($("cmp-b-end"), maxY);

    $("chk-target").innerHTML = `
      <option value="annualMm">Annual Total (12 Months)</option>
      <option value="monsoonJJAS">Monsoon Season (JJAS)</option>
      <option value="winterJF">Winter Season (JF)</option>
      <option value="preMonsoonMAM">Pre-Monsoon (MAM)</option>
      <option value="postMonsoonOND">Post-Monsoon (OND)</option>
      ${M.MONTH_NAMES.map((m, i) => `<option value="month_${i + 1}">Month: ${m}</option>`).join("")}
    `;
  }

  function setupCsvUpload() {
    $("csv-upload-input").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = M.parseCustomCSV(String(reader.result));
          activeDataset = { label: `Uploaded CSV: ${file.name}`, annual: parsed, metadata: null };
          refreshAll();
          $("upload-status").innerHTML = `<span style="color:#15803d;font-weight:600">Loaded ${parsed.length} years from ${file.name}.</span>`;
        } catch (err) {
          $("upload-status").innerHTML = `<span style="color:#dc2626;font-weight:600">CSV Error: ${err.message}</span>`;
        }
      };
      reader.readAsText(file);
    });

    $("btn-reset-default").addEventListener("click", () => {
      activeDataset = {
        label: "Jammu, J&K (ERA5 Verified, 1981–2025)",
        annual: window.JAMMU_RAINFALL_DATASET.annual,
        metadata: window.JAMMU_RAINFALL_DATASET.metadata
      };
      $("csv-upload-input").value = "";
      $("upload-status").textContent = "Restored verified Jammu (1981–2025) dataset.";
      refreshAll();
    });
  }

  function refreshAll() {
    renderTopMeta();
    populateSelectors();
    renderKPIs();
    renderWorkedMathTab();
    renderTrendsAndVennTab();
    renderExplorerAndScheduleTab();
    renderComparison();
    runObservationCheck();
  }

  function init() {
    setupTabs();
    setupCsvUpload();

    $("math-year-select").addEventListener("change", renderWorkedMathTab);
    $("btn-preset-1988").addEventListener("click", () => {
      $("math-year-select").value = "1988";
      renderWorkedMathTab();
    });
    $("btn-preset-2009").addEventListener("click", () => {
      $("math-year-select").value = "2009";
      renderWorkedMathTab();
    });
    $("btn-preset-2025").addEventListener("click", () => {
      $("math-year-select").value = "2025";
      renderWorkedMathTab();
    });

    $("exp-year").addEventListener("change", renderExplorerAndScheduleTab);
    $("exp-scope").addEventListener("change", renderExplorerAndScheduleTab);
    $("exp-month").addEventListener("change", renderExplorerAndScheduleTab);

    ["cmp-a-start", "cmp-a-end", "cmp-b-start", "cmp-b-end", "cmp-metric"].forEach((id) => {
      $(id).addEventListener("change", renderComparison);
    });
    $("btn-check-obs").addEventListener("click", runObservationCheck);

    refreshAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
