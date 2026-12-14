/**
 * Explainable Mathematical Decision-Support Layer for Jammu Rainfall Analytics
 * Converts statistical outputs into transparent water & agricultural planning insights.
 * Works in both Browser (window.JammuDecisionSupport) and Node.js.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    const math = require("./math_engine.js");
    module.exports = factory(math);
  } else {
    root.JammuDecisionSupport = factory(root.JammuMath);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (M) {
  "use strict";

  function classifyVariability(cv) {
    if (cv >= 30) return { level: "High Variability", badge: "warning" };
    if (cv >= 20) return { level: "Moderate-to-High Variability", badge: "caution" };
    return { level: "Low-to-Moderate Variability", badge: "ok" };
  }

  /**
   * Evaluate a single observation (year, season, or month) against its historical baseline.
   */
  function evaluateObservation({ observedMm, baselineSeries, periodLabel }) {
    const baselineMean = M.mean(baselineSeries);
    const baselineSd = M.standardDeviation(baselineSeries);
    const baselineCv = M.coefficientOfVariation(baselineSeries);
    const anomalyPct = M.computeAnomalyPct(observedMm, baselineMean);
    const zScore = M.computeZScore(observedMm, baselineMean, baselineSd);
    const imd = M.classifyIMDAnomaly(anomalyPct);
    const variability = classifyVariability(baselineCv);

    const sorted = [...baselineSeries].sort((a, b) => a - b);
    const belowCount = sorted.filter((v) => v <= observedMm).length;
    const percentile = M.round((belowCount / sorted.length) * 100, 1);

    let headline = "";
    const actions = [];

    if (imd.code === "LE") {
      headline = `${periodLabel} rainfall (${M.round(observedMm, 1)} mm) is exceptionally above the historical baseline (+${M.round(anomalyPct, 1)}%, Large Excess).`;
      actions.push("Water Management: High runoff potential; inspect stormwater drains, Tawi/local nallah embankments, and reservoir spillways.");
      actions.push("Agriculture Planning: Prioritize field drainage in low-lying belts to reduce waterlogging and soil erosion.");
    } else if (imd.code === "E") {
      headline = `${periodLabel} rainfall (${M.round(observedMm, 1)} mm) is substantially above normal (+${M.round(anomalyPct, 1)}%, Excess).`;
      actions.push("Water Management: Favorable recharge window for check-dams, ponds, and groundwater replenishment; monitor peak daily spells.");
      actions.push("Agriculture Planning: Maintain surface drainage channels and adjust supplemental irrigation schedules downward.");
    } else if (imd.code === "N") {
      const sign = anomalyPct >= 0 ? "+" : "";
      headline = `${periodLabel} rainfall (${M.round(observedMm, 1)} mm) lies within the IMD Normal band (${sign}${M.round(anomalyPct, 1)}%).`;
      actions.push("Water Management: Standard storage and seasonal allocation plans apply; watch intra-seasonal distribution across months.");
      actions.push("Agriculture Planning: Rainfall total aligns with historical norms, though short dry spells should still be monitored.");
    } else if (imd.code === "D") {
      headline = `${periodLabel} rainfall (${M.round(observedMm, 1)} mm) is substantially below the historical baseline (${M.round(anomalyPct, 1)}%, Deficient).`;
      actions.push("Water Management: Conserve surface storage early, restrict non-essential losses, and prepare canal/groundwater augmentation.");
      actions.push("Agriculture Planning: Prioritize moisture-conservation practices (mulching, micro-irrigation) and drought-resilient scheduling.");
    } else {
      headline = `${periodLabel} rainfall (${M.round(observedMm, 1)} mm) shows severe rainfall deficit (${M.round(anomalyPct, 1)}%, ${imd.label}).`;
      actions.push("Water Management: Critical deficit state relative to historical norm; activate drought-contingency water rationing and reserve protection.");
      actions.push("Agriculture Planning: High moisture-stress risk for rain-fed crops; prioritize life-saving irrigation where storage permits.");
    }

    if (baselineCv >= 25) {
      actions.push(`Variability Note: Historical CV is ${M.round(baselineCv, 1)}% (${variability.level}), meaning year-to-year swings around the mean are wide.`);
    }

    return {
      periodLabel,
      observedMm: M.round(observedMm, 2),
      baselineMean: M.round(baselineMean, 2),
      baselineSd: M.round(baselineSd, 2),
      baselineCv: M.round(baselineCv, 2),
      anomalyPct: M.round(anomalyPct, 2),
      zScore: M.round(zScore, 2),
      percentile,
      imd,
      variability,
      headline,
      actions,
      mathProof: [
        { label: "Observed Rainfall", value: `${M.round(observedMm, 1)} mm` },
        { label: "Historical Mean", value: `${M.round(baselineMean, 1)} mm` },
        { label: "Deviation (Anomaly %)", value: `${anomalyPct >= 0 ? "+" : ""}${M.round(anomalyPct, 2)}%` },
        { label: "Standardized Score (z)", value: `${zScore >= 0 ? "+" : ""}${M.round(zScore, 2)}` },
        { label: "Historical CV", value: `${M.round(baselineCv, 2)}%` },
        { label: "Historical Percentile", value: `${percentile}th` }
      ]
    };
  }

  /**
   * Evaluate a multi-year period summary (e.g., all years or a selected range)
   */
  function evaluatePeriodSummary(summary, label = "Selected Period") {
    if (!summary) return null;
    const varClass = classifyVariability(summary.cv);
    const findings = [];

    findings.push(
      `${label} averages ${summary.mean} mm with a sample SD of ${summary.sd} mm (CV = ${summary.cv}%, ${varClass.level}).`
    );
    if (summary.monsoonSharePct > 0) {
      findings.push(
        `Monsoon (JJAS) contributes ${summary.monsoonSharePct}% of total annual rainfall, with an annual PCI of ${summary.pci} (${summary.pciClassification}).`
      );
    }
    findings.push(
      `Linear trend is ${summary.regression.slope >= 0 ? "+" : ""}${summary.regression.slope} mm/year (p = ${summary.regression.pValue}; Mann–Kendall p = ${summary.mannKendall.pValue}).`
    );

    const nonNormal = summary.imdCounts.LE + summary.imdCounts.E + summary.imdCounts.D + summary.imdCounts.LD + summary.imdCounts.NR;
    const abnormalPct = M.round((nonNormal / summary.count) * 100, 1);
    findings.push(
      `${nonNormal} out of ${summary.count} years (${abnormalPct}%) departed from the IMD Normal band (±19.9%): ${summary.imdCounts.E + summary.imdCounts.LE} wet years and ${summary.imdCounts.D + summary.imdCounts.LD + summary.imdCounts.NR} dry years.`
    );

    return {
      label,
      variability: varClass,
      abnormalPct,
      findings
    };
  }

  /**
   * Generate answers to the 3 core research questions from the problem statement
   */
  function generateExecutiveFindings(annualRecords) {
    const full = M.summarizeAnnualRecords(annualRecords, "annualMm");
    const monsoon = M.summarizeAnnualRecords(annualRecords, "monsoonJJAS");
    const decades = M.decadeBreakdown(annualRecords, "annualMm");

    const mid = Math.floor(annualRecords.length / 2);
    const firstHalf = annualRecords.slice(0, mid);
    const secondHalf = annualRecords.slice(mid);
    const halfComparison = M.comparePeriods(
      firstHalf,
      secondHalf,
      `${firstHalf[0].year}–${firstHalf[firstHalf.length - 1].year}`,
      `${secondHalf[0].year}–${secondHalf[secondHalf.length - 1].year}`,
      "annualMm"
    );

    const cvRow = halfComparison.rows.find((r) => r.metric.includes("CV"));
    const meanRow = halfComparison.rows.find((r) => r.metric === "Mean Rainfall");

    const q1 = {
      question: "1. Have rainfall patterns in Jammu changed over time?",
      answer:
        `Over ${full.startYear}–${full.endYear} (${full.count} years), annual rainfall has a linear slope of ${full.regression.slope >= 0 ? "+" : ""}${full.regression.slope} mm/yr (R² = ${full.regression.rSquared}, p = ${full.regression.pValue}) and Mann–Kendall Sen's slope = ${full.mannKendall.senSlope} mm/yr (p = ${full.mannKendall.pValue}). Comparing ${halfComparison.labelA} vs ${halfComparison.labelB}, mean annual rainfall shifted by ${meanRow.pctChange >= 0 ? "+" : ""}${meanRow.pctChange}% (${meanRow.valA} mm → ${meanRow.valB} mm).`
    };

    const q2 = {
      question: "2. Has rainfall variability increased or decreased?",
      answer:
        `Overall historical CV is ${full.cv}% (SD = ${full.sd} mm around a mean of ${full.mean} mm), with PCI = ${full.pci} (${full.pciClassification}). Between ${halfComparison.labelA} and ${halfComparison.labelB}, CV changed from ${cvRow.valA}% to ${cvRow.valB}% (${cvRow.absChange >= 0 ? "+" : ""}${cvRow.absChange} percentage points).`
    };

    const wetCount = full.imdCounts.LE + full.imdCounts.E;
    const dryCount = full.imdCounts.D + full.imdCounts.LD + full.imdCounts.NR;
    const q3 = {
      question: "3. How frequently have unusually wet or dry conditions occurred?",
      answer:
        `Out of ${full.count} years, ${full.imdCounts.N} (${M.round((full.imdCounts.N / full.count) * 100, 1)}%) were Normal, ${wetCount} were Excess/Large Excess (wettest: ${full.wettestYear.year} at ${full.wettestYear.value} mm), and ${dryCount} were Deficient/Large Deficient (driest: ${full.driestYear.year} at ${full.driestYear.value} mm). Monsoon (JJAS) delivers ${full.monsoonSharePct}% of annual rainfall (mean ${monsoon.mean} mm).`
    };

    return {
      full,
      monsoon,
      decades,
      halfComparison,
      questions: [q1, q2, q3]
    };
  }

  return {
    classifyVariability,
    evaluateObservation,
    evaluatePeriodSummary,
    generateExecutiveFindings
  };
});
