/**
 * Rainfall-Focused Mathematical Framework (UFDDPC102 & Statistical Derivations)
 * Covers: Polya's Method, Estimation Error Analysis, Worked Step-by-Step Formula Proofs,
 * 3-Set Rainfall Venn Partition, and 12-Month Rainfall-Driven Water Scheduling.
 * Works in both Browser (window.JammuMath102) and Node.js.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    const math = require("./math_engine.js");
    module.exports = factory(math);
  } else {
    root.JammuMath102 = factory(root.JammuMath);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (M) {
  "use strict";

  /**
   * Computes Normal Band Estimation (Mean +- 20%) and Estimation Error
   */
  function estimationAnalysis(annualRecords, selectedYear) {
    const values = annualRecords.map((r) => r.annualMm);
    const exactMean = M.mean(values);
    const rng = M.rangeStats(values);
    const midrangeEstimate = (rng.min + rng.max) / 2;
    const medianVal = M.median(values);

    const midrangeErrorPct =
      exactMean > 0 ? Math.abs((midrangeEstimate - exactMean) / exactMean) * 100 : 0;

    // Normal IMD band: [0.8 * mean, 1.2 * mean]
    const normalLow = M.round(exactMean * 0.8, 2);
    const normalHigh = M.round(exactMean * 1.2, 2);

    const target = annualRecords.find((r) => r.year === selectedYear) || annualRecords[0];
    // Estimate annual total from Monsoon (JJAS) using 60% rule-of-thumb (Monsoon / 0.60)
    const ruleOfThumbAnnualEst = M.round(target.monsoonJJAS / 0.6, 2);
    const thumbErrorPct =
      target.annualMm > 0
        ? M.round((Math.abs(ruleOfThumbAnnualEst - target.annualMm) / target.annualMm) * 100, 2)
        : 0;

    return {
      exactMean: M.round(exactMean, 2),
      medianVal: M.round(medianVal, 2),
      minVal: M.round(rng.min, 2),
      maxVal: M.round(rng.max, 2),
      midrangeEstimate: M.round(midrangeEstimate, 2),
      midrangeErrorPct: M.round(midrangeErrorPct, 2),
      normalBand: { low: normalLow, high: normalHigh },
      selectedYear: target.year,
      selectedAnnual: target.annualMm,
      selectedMonsoon: target.monsoonJJAS,
      ruleOfThumbAnnualEst,
      thumbErrorPct
    };
  }

  /**
   * Produces full step-by-step mathematical formula substitutions for a selected year
   */
  function workedFormulasForYear(annualRecords, selectedYear) {
    const summary = M.summarizeAnnualRecords(annualRecords, "annualMm");
    const rec = annualRecords.find((r) => r.year === selectedYear) || annualRecords[annualRecords.length - 1];
    const n = annualRecords.length;
    const totalSum = M.round(M.sum(annualRecords.map((r) => r.annualMm)), 2);

    const sqDiffSum = M.round(
      annualRecords.reduce((acc, r) => acc + Math.pow(r.annualMm - summary.mean, 2), 0),
      2
    );

    const months = rec.months || new Array(12).fill(0);
    const sumMonthSq = M.round(months.reduce((acc, p) => acc + p * p, 0), 2);
    const yearTotal = rec.annualMm;
    const yearPci = yearTotal > 0 ? M.round((100 * sumMonthSq) / (yearTotal * yearTotal), 2) : 0;

    const anomalyPct = M.round(M.computeAnomalyPct(yearTotal, summary.mean), 2);
    const imd = M.classifyIMDAnomaly(anomalyPct);
    const zScore = M.round(M.computeZScore(yearTotal, summary.mean, summary.sd), 3);

    return {
      year: rec.year,
      n,
      totalSum,
      mean: summary.mean,
      sqDiffSum,
      variance: summary.variance,
      sd: summary.sd,
      cv: summary.cv,
      yearTotal,
      sumMonthSq,
      yearPci,
      anomalyPct,
      imd,
      zScore,
      regression: summary.regression,
      mannKendall: summary.mannKendall,
      steps: [
        {
          title: "1. Arithmetic Mean (x̄)",
          formula: "x̄ = (Σ xᵢ) / n",
          substitution: `x̄ = ${totalSum} / ${n}`,
          result: `${summary.mean} mm`
        },
        {
          title: "2. Sample Variance (s²) & Standard Deviation (s)",
          formula: "s² = Σ(xᵢ − x̄)² / (n − 1),   s = √s²",
          substitution: `s² = ${sqDiffSum} / (${n} − 1) = ${summary.variance};   s = √(${summary.variance})`,
          result: `s = ${summary.sd} mm`
        },
        {
          title: "3. Coefficient of Variation (CV)",
          formula: "CV = (s / x̄) × 100%",
          substitution: `CV = (${summary.sd} / ${summary.mean}) × 100`,
          result: `${summary.cv}%`
        },
        {
          title: `4. IMD Rainfall Anomaly % for ${rec.year}`,
          formula: "Anomaly % = [(Observed − x̄) / x̄] × 100",
          substitution: `Anomaly % = [(${yearTotal} − ${summary.mean}) / ${summary.mean}] × 100`,
          result: `${anomalyPct >= 0 ? "+" : ""}${anomalyPct}% (${imd.label})`
        },
        {
          title: `5. Standardized Score (z-score) for ${rec.year}`,
          formula: "z = (Observed − x̄) / s",
          substitution: `z = (${yearTotal} − ${summary.mean}) / ${summary.sd}`,
          result: `${zScore >= 0 ? "+" : ""}${zScore} SD`
        },
        {
          title: `6. Oliver (1980) Annual PCI for ${rec.year}`,
          formula: "PCI = 100 × [Σᵢ₌₁¹² pᵢ²] / [Σᵢ₌₁¹² pᵢ]²",
          substitution: `PCI = 100 × ${sumMonthSq} / (${yearTotal})²`,
          result: `${yearPci}`
        },
        {
          title: "7. OLS Linear Trend Equation (1981–2025)",
          formula: "ŷ = β₁·Year + β₀,   β₁ = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)²",
          substitution: `ŷ = (${summary.regression.slope})·Year + (${summary.regression.intercept}),  R² = ${summary.regression.rSquared},  p = ${summary.regression.pValue}`,
          result: `${summary.regression.slope} mm/yr`
        }
      ]
    };
  }

  /**
   * 3-Set Rainfall Venn Analysis over the 45-year dataset:
   * Set A: Non-Normal IMD Years (|Anomaly %| >= 20%)
   * Set B: Recent Era Years (year >= 2003)
   * Set C: Below-Median Rainy-Day Years (rainyDays < medianRainyDays)
   */
  function computeVennAnalysis(annualRecords) {
    const summary = M.summarizeAnnualRecords(annualRecords, "annualMm");
    const medianRainy = M.median(annualRecords.map((r) => r.rainyDays || 0));
    const cutoffYear = annualRecords[Math.floor(annualRecords.length / 2)].year;

    const regions = {
      onlyA: [],
      onlyB: [],
      onlyC: [],
      AB_notC: [],
      AC_notB: [],
      BC_notA: [],
      ABC: [],
      outside: []
    };

    const setA = [];
    const setB = [];
    const setC = [];

    for (const r of summary.series) {
      const inA = r.imd.code !== "N";
      const inB = r.year >= cutoffYear;
      const inC = (r.rainyDays || 0) < medianRainy;

      if (inA) setA.push(r.year);
      if (inB) setB.push(r.year);
      if (inC) setC.push(r.year);

      if (inA && inB && inC) regions.ABC.push(r.year);
      else if (inA && inB && !inC) regions.AB_notC.push(r.year);
      else if (inA && !inB && inC) regions.AC_notB.push(r.year);
      else if (!inA && inB && inC) regions.BC_notA.push(r.year);
      else if (inA && !inB && !inC) regions.onlyA.push(r.year);
      else if (!inA && inB && !inC) regions.onlyB.push(r.year);
      else if (!inA && !inB && inC) regions.onlyC.push(r.year);
      else regions.outside.push(r.year);
    }

    const totalU = summary.series.length;
    const unionAB = new Set([...setA, ...setB]).size;
    const interAB = setA.filter((y) => setB.includes(y)).length;

    return {
      totalU,
      cutoffYear,
      medianRainy: M.round(medianRainy, 1),
      definitions: {
        A: "Non-Normal IMD Years (|Anomaly %| ≥ 20%)",
        B: `Recent Era Years (Year ≥ ${cutoffYear})`,
        C: `Below-Median Rainy Days (< ${M.round(medianRainy, 1)} days/yr)`
      },
      counts: {
        A: setA.length,
        B: setB.length,
        C: setC.length,
        onlyA: regions.onlyA.length,
        onlyB: regions.onlyB.length,
        onlyC: regions.onlyC.length,
        AB_notC: regions.AB_notC.length,
        AC_notB: regions.AC_notB.length,
        BC_notA: regions.BC_notA.length,
        ABC: regions.ABC.length,
        outside: regions.outside.length,
        unionAB,
        interAB
      },
      regions
    };
  }

  /**
   * 12-Month Jammu Water, Drainage & Irrigation Scheduling Matrix
   * Derived mathematically from monthly rainfall averages and CV (1981-2025).
   */
  function buildWaterSchedulingModel(annualRecords) {
    const clim = M.monthlyClimatology(annualRecords);

    const monthlyPlan = clim.map((c) => {
      let phase = "Moderate Transition";
      let drainMaint = "Inspect";
      let harvesting = "Standby";
      let irrigation = "Moderate";
      let slotColor = "#0284c7";

      if (c.mean >= 150) {
        phase = "Peak Monsoon Inflow";
        drainMaint = "Emergency Flood Watch";
        harvesting = "Max Capture & Storage";
        irrigation = "Pause / Drain Excess";
        slotColor = "#1d4ed8";
      } else if (c.month === 4 || c.month === 5) {
        phase = "Pre-Monsoon Dry Window";
        drainMaint = "Desilt & Clear Drains";
        harvesting = "Prep Check-Dams";
        irrigation = "High Supplemental";
        slotColor = "#d97706";
      } else if (c.mean < 45) {
        phase = "Dry Conservation Window";
        drainMaint = "Routine";
        harvesting = "Protect Reserves";
        irrigation = "Conserve / Micro-Irrigate";
        slotColor = "#dc2626";
      }

      return {
        month: c.month,
        monthName: c.monthName,
        shortName: c.shortName,
        meanMm: c.mean,
        cvPct: c.cv,
        phase,
        drainMaint,
        harvesting,
        irrigation,
        slotColor
      };
    });

    return { monthlyPlan };
  }

  return {
    estimationAnalysis,
    workedFormulasForYear,
    computeVennAnalysis,
    buildWaterSchedulingModel
  };
});
