/**
 * Application Controller for Jammu Rainfall Mathematical Framework (UFDDPC102)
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

  // =========================================================================
  // TAB 1: WORKED FORMULAS, ESTIMATION & REASONING
  // =========================================================================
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
        <div class="worked-title">3. Quick Monsoon Rule-of-Thumb Estimate (${est.selectedYear})</div>
        <div class="worked-eq">Estimated Annual ≈ Monsoon(JJAS) / 0.60</div>
        <div class="worked-sub">${est.selectedMonsoon} / 0.60 = ${est.ruleOfThumbAnnualEst} mm vs. Actual ${est.selectedAnnual} mm</div>
        <div class="worked-res">Relative Error = ${est.thumbErrorPct}%</div>
      </div>
    `;

    $("reasoning-panel").innerHTML = `
      <div class="qa-box" style="margin-bottom:12px;">
        <h4>Inductive Reasoning (Specific Observations → General Rule)</h4>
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

  // =========================================================================
  // TAB 2: VENN DIAGRAMS, LOGIC & SWITCHING CIRCUITS
  // =========================================================================
  function renderLogicVennTab() {
    const recs = activeDataset.annual;
    const venn = M102.computeVennAnalysis(recs);
    C.renderVennDiagramSVG($("venn-svg-container"), venn);

    $("venn-definitions").innerHTML = `
      <div class="formula-box" style="margin-bottom:0;">
        <strong>Set A:</strong> ${venn.definitions.A} → |A| = ${venn.counts.A}<br>
        <strong>Set B:</strong> ${venn.definitions.B} → |B| = ${venn.counts.B}<br>
        <strong>Set C:</strong> ${venn.definitions.C} → |C| = ${venn.counts.C}
      </div>
    `;

    $("venn-proof-panel").innerHTML = `
      <div class="worked-card">
        <div class="worked-title">Inclusion–Exclusion Principle Verification (Sets A &amp; B)</div>
        <div class="worked-eq">|A ∪ B| = |A| + |B| − |A ∩ B|</div>
        <div class="worked-sub">${venn.counts.unionAB} = ${venn.counts.A} + ${venn.counts.B} − ${venn.counts.interAB}</div>
        <div class="worked-res">Verified: ${venn.counts.A + venn.counts.B - venn.counts.interAB === venn.counts.unionAB ? "Exact Match" : "Check"}</div>
      </div>
      <div class="worked-card">
        <div class="worked-title">De Morgan's Law Proof: (A ∪ B)′ = A′ ∩ B′</div>
        <div class="worked-eq">|(A ∪ B)′| = |U| − |A ∪ B| = ${venn.totalU} − ${venn.counts.unionAB} = ${venn.deMorganCheck.lhs}</div>
        <div class="worked-sub">|A′ ∩ B′| (Normal years before ${venn.cutoffYear}) = ${venn.deMorganCheck.rhs}</div>
        <div class="worked-res">De Morgan's Identity Holds: ${venn.deMorganCheck.holds ? "TRUE (LHS = RHS)" : "FALSE"}</div>
      </div>
      ${venn.syllogisms
        .map(
          (s) => `
        <div class="qa-box" style="margin-bottom:10px;">
          <h4>Formal Syllogistic Argument</h4>
          <p>${s.premise1}<br>${s.premise2}<br><strong>${s.conclusion}</strong></p>
        </div>`
        )
        .join("")}
    `;

    renderSwitchingCircuitAndTruthTable();
  }

  function renderSwitchingCircuitAndTruthTable() {
    const recs = activeDataset.annual;
    const meanAnnual = M.mean(recs.map((r) => r.annualMm));
    const selYear = Number($("logic-year-select").value) || recs[recs.length - 1].year;
    const yearRec = recs.find((r) => r.year === selYear) || recs[recs.length - 1];
    const state = M102.evaluateSwitchingLogic(yearRec, meanAnnual);

    const chip = (name, val) =>
      `<span class="chip ${val ? "chip-on" : "chip-off"}">${name} = ${val ? "1 (TRUE)" : "0 (FALSE)"}</span>`;

    $("logic-input-chips").innerHTML = `
      ${chip("P (Deficient)", state.inputs.P)}
      ${chip("Q (Excess)", state.inputs.Q)}
      ${chip("R (Monsoon≥65%)", state.inputs.R)}
      <span class="chip chip-off">Anomaly: ${state.anomalyPct >= 0 ? "+" : ""}${state.anomalyPct}%</span>
    `;

    C.renderSwitchingCircuitSVG($("circuit-svg-container"), state);

    const rows = M102.generateLogicTruthTable();
    const pInt = state.inputs.P ? 1 : 0;
    const qInt = state.inputs.Q ? 1 : 0;
    const rInt = state.inputs.R ? 1 : 0;

    $("truth-table-body").innerHTML = rows
      .map((row) => {
        const isMatch = row.P === pInt && row.Q === qInt && row.R === rInt;
        const statusText = !row.feasibleInReality
          ? "Impossible (P & Q mutually exclusive)"
          : row.droughtSwitch
          ? "Drought Conservation Active"
          : row.floodWatchSwitch
          ? "Flood / Monsoon Watch Active"
          : "Normal Operations";
        return `
          <tr class="${isMatch ? "truth-active" : ""}">
            <td>${row.P}</td>
            <td>${row.Q}</td>
            <td>${row.R}</td>
            <td>${row.droughtSwitch}</td>
            <td>${row.floodWatchSwitch}</td>
            <td>${row.normalSwitch}</td>
            <td>${isMatch ? `→ ${statusText} (${state.year})` : statusText}</td>
          </tr>
        `;
      })
      .join("");
  }

  // =========================================================================
  // TAB 3: SCHEDULING & PATH FINDING (TSP)
  // =========================================================================
  function renderSchedulingAndTSPTab() {
    const recs = activeDataset.annual;
    const sched = M102.buildWaterSchedulingModel(recs);

    $("scheduling-coloring-panel").innerHTML = `
      <p style="font-size:0.88rem;color:var(--muted);margin-top:0;">
        Tasks that compete for the same municipal engineering crew or canal window form conflict edges in a graph.
        Greedy Graph Coloring assigns non-conflicting shifts using <strong>χ(G) ≤ ${sched.minSlotsRequired} shift slots</strong>:
      </p>
      <table>
        <thead><tr><th>ID</th><th>Operation Task</th><th>Season Window</th><th>Conflicts With</th><th>Assigned Shift</th></tr></thead>
        <tbody>
          ${sched.coloredTasks
            .map(
              (t) => `
            <tr>
              <td><strong>${t.id}</strong></td>
              <td>${t.name}</td>
              <td>${t.window}</td>
              <td>${t.conflicts.join(", ")}</td>
              <td><span class="chip chip-on">${t.assignedSlotLabel}</span></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;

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

    renderTSPView();
  }

  function renderTSPView() {
    const startIdx = Number($("tsp-start-select").value) || 0;
    const algo = $("tsp-algo-select").value;
    const tsp = M102.solveJammuInspectionTSP(startIdx);
    const chosen = algo === "nn" ? tsp.nearestNeighbor : tsp.optimal;
    const color = algo === "nn" ? "#d97706" : "#1d4ed8";

    C.renderTSPGraphSVG($("tsp-svg-container"), tsp, chosen.tourIndices, color);

    $("tsp-summary-panel").innerHTML = `
      <div class="worked-card" style="margin-bottom:0;">
        <div class="worked-title">Evaluated ${tsp.totalPermutationsChecked} Hamiltonian Cycles ((5−1)! = 24)</div>
        <div class="worked-sub"><strong>Exact Optimal Tour:</strong> ${tsp.optimal.tourNames.join(" → ")} = <strong>${tsp.optimal.distanceKm} km</strong></div>
        <div class="worked-sub"><strong>Nearest-Neighbor Heuristic:</strong> ${tsp.nearestNeighbor.tourNames.join(" → ")} = <strong>${tsp.nearestNeighbor.distanceKm} km</strong></div>
        <div class="worked-res">Heuristic Gap = +${tsp.heuristicGapKm} km</div>
      </div>
    `;

    $("tsp-matrix-head").innerHTML = `
      <tr><th>Station</th>${tsp.stations.map((s) => `<th class="num">${s.name}</th>`).join("")}</tr>
    `;
    $("tsp-matrix-body").innerHTML = tsp.stations
      .map(
        (s, i) => `
      <tr>
        <td><strong>${s.name}</strong></td>
        ${tsp.matrix[i].map((d) => `<td class="num">${d === 0 ? "—" : d + " km"}</td>`).join("")}
      </tr>`
      )
      .join("");
  }

  // =========================================================================
  // TAB 4: NUMBER SYSTEMS, MODULAR ARITHMETIC & RSA
  // =========================================================================
  function renderBasesTab() {
    const val = Number($("base-int-input").value);
    const n = Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;

    const bases = [2, 8, 16].map((b) => M102.convertBaseWithSteps(n, b));
    const names = { 2: "Binary (Base 2)", 8: "Octal (Base 8)", 16: "Hexadecimal (Base 16)" };

    $("base-conversion-results").innerHTML = bases
      .map(
        (res) => `
      <div class="worked-card">
        <div class="worked-title">${names[res.base]}: (${res.decimal})₁₀ = (${res.result})${res.base}</div>
        <div class="worked-eq">Positional Check: ${res.expansion}</div>
        <div class="worked-sub">Division remainders (bottom → top): ${res.steps.map((s) => `${s.dividend}÷${s.divisor}=${s.quotient} R ${s.remainder}`).join(" | ")}</div>
      </div>`
      )
      .join("");
  }

  function renderModMonth() {
    const start = Number($("mod-start-month").value) || 1;
    const k = Number($("mod-offset-input").value) || 0;
    const res = M102.modularMonthOffset(start, k);
    $("mod-month-result").innerHTML = `
      <div class="worked-card" style="margin-bottom:0;">
        <div class="worked-title">Cyclic Month Calculation (mod 12)</div>
        <div class="worked-eq">${res.equation}</div>
        <div class="worked-res">${res.startName} + (${res.offsetMonths} months) → ${res.targetName}</div>
      </div>
    `;
  }

  function renderRSAPanel() {
    const p = Number($("rsa-p-input").value);
    const q = Number($("rsa-q-input").value);
    const msg = Number($("rsa-m-input").value);
    try {
      const r = M102.rsaDemo(msg, p, q);
      $("rsa-proof-panel").innerHTML = `
        <div class="worked-card">
          <div class="worked-title">Step 1: Modulus &amp; Euler's Totient Function</div>
          <div class="worked-eq">n = p × q = ${r.p} × ${r.q} = ${r.n}; &nbsp;&nbsp; φ(n) = (p − 1)(q − 1) = ${r.p - 1} × ${r.q - 1} = ${r.phi}</div>
        </div>
        <div class="worked-card">
          <div class="worked-title">Step 2: Public Key (e, n) &amp; Private Key (d, n)</div>
          <div class="worked-eq">Public Exponent e = ${r.e} (gcd(${r.e}, ${r.phi}) = 1) &nbsp;|&nbsp; Private Exponent d = e⁻¹ mod φ(n) = ${r.d}</div>
          <div class="worked-sub">Verification: (e × d) mod φ(n) = (${r.e} × ${r.d}) mod ${r.phi} = ${r.edModPhi}</div>
        </div>
        <div class="worked-card" style="margin-bottom:0;">
          <div class="worked-title">Step 3: Encrypt &amp; Decrypt Alert Code M = ${r.message}</div>
          <div class="worked-eq">Encrypt: C = Mᵉ mod n = ${r.message}^${r.e} mod ${r.n} = <strong>${r.cipher}</strong></div>
          <div class="worked-eq">Decrypt: M′ = Cᵈ mod n = ${r.cipher}^${r.d} mod ${r.n} = <strong>${r.decrypted}</strong></div>
          <div class="worked-res">RSA Round-Trip Verified: ${r.verified ? "SUCCESS (M′ = M)" : "FAILED"}</div>
        </div>
      `;
    } catch (err) {
      $("rsa-proof-panel").innerHTML = `<div class="worked-card" style="border-left-color:#dc2626;color:#dc2626;"><strong>Input Error:</strong> ${err.message}</div>`;
    }
  }

  // =========================================================================
  // TAB 5 & TAB 6: STATISTICAL TRENDS, EXPLORER, WHAT CHANGED, CHECKER & CSV
  // =========================================================================
  function renderTrendsOverview() {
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
  }

  function renderExplorer() {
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

    $("logic-year-select").innerHTML = revYearOpts;
    $("logic-year-select").value = years.includes(1988) ? "1988" : String(maxY);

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

    $("tsp-start-select").innerHTML = M102.solveJammuInspectionTSP(0).stations
      .map((s) => `<option value="${s.id}">${s.name}</option>`)
      .join("");

    $("mod-start-month").innerHTML = M.MONTH_NAMES.map((name, i) => `<option value="${i + 1}">${i + 1}. ${name}</option>`).join("");
    $("mod-start-month").value = "6";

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
    renderLogicVennTab();
    renderSchedulingAndTSPTab();
    renderBasesTab();
    renderModMonth();
    renderRSAPanel();
    renderTrendsOverview();
    renderExplorer();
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

    $("logic-year-select").addEventListener("change", renderSwitchingCircuitAndTruthTable);
    $("tsp-start-select").addEventListener("change", renderTSPView);
    $("tsp-algo-select").addEventListener("change", renderTSPView);
    $("btn-convert-bases").addEventListener("click", renderBasesTab);
    $("btn-calc-mod").addEventListener("click", renderModMonth);
    $("btn-run-rsa").addEventListener("click", renderRSAPanel);

    $("exp-year").addEventListener("change", renderExplorer);
    $("exp-scope").addEventListener("change", renderExplorer);
    $("exp-month").addEventListener("change", renderExplorer);

    ["cmp-a-start", "cmp-a-end", "cmp-b-start", "cmp-b-end", "cmp-metric"].forEach((id) => {
      $(id).addEventListener("change", renderComparison);
    });
    $("btn-check-obs").addEventListener("click", runObservationCheck);

    refreshAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
