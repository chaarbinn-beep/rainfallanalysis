/**
 * Mathematical & Statistical Analysis Engine for Jammu Rainfall Analytics
 * Works in both Browser (window.JammuMath) and Node.js (CommonJS / ESM import).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.JammuMath = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const SEASONS = [
    { key: "winterJF", label: "Winter (JF)", months: [1, 2] },
    { key: "preMonsoonMAM", label: "Pre-Monsoon (MAM)", months: [3, 4, 5] },
    { key: "monsoonJJAS", label: "Monsoon (JJAS)", months: [6, 7, 8, 9] },
    { key: "postMonsoonOND", label: "Post-Monsoon (OND)", months: [10, 11, 12] }
  ];

  function round(val, decimals = 2) {
    if (!Number.isFinite(val)) return 0;
    const factor = Math.pow(10, decimals);
    return Math.round(val * factor) / factor;
  }

  function sum(arr) {
    return arr.reduce((acc, v) => acc + v, 0);
  }

  function mean(arr) {
    if (!arr || arr.length === 0) return 0;
    return sum(arr) / arr.length;
  }

  function median(arr) {
    if (!arr || arr.length === 0) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function sampleVariance(arr) {
    if (!arr || arr.length < 2) return 0;
    const m = mean(arr);
    const sqDiffs = arr.reduce((acc, v) => acc + (v - m) * (v - m), 0);
    return sqDiffs / (arr.length - 1);
  }

  function standardDeviation(arr) {
    return Math.sqrt(sampleVariance(arr));
  }

  function rangeStats(arr) {
    if (!arr || arr.length === 0) return { min: 0, max: 0, span: 0 };
    let min = arr[0];
    let max = arr[0];
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] < min) min = arr[i];
      if (arr[i] > max) max = arr[i];
    }
    return { min, max, span: max - min };
  }

  /**
   * Coefficient of Variation (%) = (Sample SD / Mean) * 100
   */
  function coefficientOfVariation(arr) {
    const m = mean(arr);
    if (m === 0) return 0;
    return (standardDeviation(arr) / m) * 100;
  }

  /**
   * Oliver (1980) Precipitation Concentration Index (Annual, 12 months):
   * PCI = 100 * sum(p_i^2) / (sum(p_i))^2
   */
  function precipitationConcentrationIndex(monthlyTotals) {
    if (!monthlyTotals || monthlyTotals.length === 0) {
      return { pci: 0, classification: "No Data" };
    }
    const total = sum(monthlyTotals);
    if (total <= 0) return { pci: 0, classification: "No Rain" };
    const sumSq = monthlyTotals.reduce((acc, p) => acc + p * p, 0);
    const pci = (100 * sumSq) / (total * total);

    let classification = "Uniform";
    if (pci > 20) classification = "Strongly Irregular";
    else if (pci >= 16) classification = "Irregular";
    else if (pci >= 10) classification = "Moderate Seasonality";

    return { pci: round(pci, 2), classification };
  }

  /**
   * Simple Trailing/Centered Moving Average for time-series smoothing.
   * Returns centered moving average with null at edges where full window is unavailable.
   */
  function movingAverage(arr, windowSize = 5) {
    if (!arr || arr.length === 0 || windowSize < 1) return [];
    const half = Math.floor(windowSize / 2);
    return arr.map((_, idx) => {
      if (windowSize % 2 === 1) {
        if (idx - half < 0 || idx + half >= arr.length) return null;
        let total = 0;
        for (let j = idx - half; j <= idx + half; j++) total += arr[j];
        return round(total / windowSize, 2);
      } else {
        if (idx - windowSize + 1 < 0) return null;
        let total = 0;
        for (let j = idx - windowSize + 1; j <= idx; j++) total += arr[j];
        return round(total / windowSize, 2);
      }
    });
  }

  /**
   * Standard normal CDF approximation (Abramowitz & Stegun 7.1.26)
   */
  function normalCdf(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
    const p =
      d *
      t *
      (0.31938153 +
        t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z > 0 ? 1 - p : p;
  }

  /**
   * Log-gamma approximation (Lanczos) for Student-t p-value calculation
   */
  function logGamma(z) {
    const p = [
      676.5203681218851, -1259.1392167224028, 771.3234287776531,
      -176.6150291621406, 12.507343278686905, -0.13857109526572012,
      9.984369578019572e-6, 1.5056327351493116e-7
    ];
    if (z < 0.5) {
      return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
    }
    z -= 1;
    let x = 0.9999999999998099;
    for (let i = 0; i < p.length; i++) {
      x += p[i] / (z + i + 1);
    }
    const t = z + p.length - 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  function betacf(a, b, x) {
    const MAXIT = 100;
    const EPS = 3e-7;
    const FPMIN = 1e-30;
    const qab = a + b;
    const qap = a + 1;
    const qam = a - 1;
    let c = 1;
    let d = 1 - (qab * x) / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m;
      let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c;
      if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      h *= d * c;
      aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c;
      if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }

  function regularizedIncompleteBeta(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(
      logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
    );
    if (x < (a + 1) / (a + b + 2)) {
      return (bt * betacf(a, b, x)) / a;
    }
    return 1 - (bt * betacf(b, a, 1 - x)) / b;
  }

  function studentTTwoTailedP(tAbs, df) {
    if (df <= 0) return 1;
    const x = df / (df + tAbs * tAbs);
    return regularizedIncompleteBeta(df / 2, 0.5, x);
  }

  /**
   * Ordinary Least Squares (OLS) Linear Regression
   */
  function linearRegression(xs, ys) {
    const n = Math.min(xs.length, ys.length);
    if (n < 3) {
      return {
        slope: 0, intercept: mean(ys), r: 0, rSquared: 0,
        tStat: 0, pValue: 1, isSignificant: false, direction: "Insufficient Data"
      };
    }

    const xMean = mean(xs);
    const yMean = mean(ys);
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - xMean;
      const dy = ys[i] - yMean;
      sxx += dx * dx;
      syy += dy * dy;
      sxy += dx * dy;
    }

    const slope = sxx === 0 ? 0 : sxy / sxx;
    const intercept = yMean - slope * xMean;
    const r = sxx === 0 || syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy);
    const rSquared = r * r;

    let sse = 0;
    for (let i = 0; i < n; i++) {
      const pred = slope * xs[i] + intercept;
      const err = ys[i] - pred;
      sse += err * err;
    }
    const df = n - 2;
    const seSlope = sxx === 0 ? 0 : Math.sqrt(sse / df / sxx);
    let tStat = 0;
    let pValue = 1;
    if (seSlope > 0) {
      tStat = slope / seSlope;
      pValue = studentTTwoTailedP(Math.abs(tStat), df);
    } else if (sxx > 0 && slope !== 0) {
      // Zero residual error with non-zero slope => exact linear relationship
      tStat = slope > 0 ? 9999 : -9999;
      pValue = 0;
    }
    const isSignificant = pValue < 0.05;

    let direction = "Stable / No Significant Linear Trend";
    if (isSignificant) {
      direction = slope > 0 ? "Statistically Significant Increasing Trend" : "Statistically Significant Decreasing Trend";
    } else if (Math.abs(slope) > 0.01) {
      direction = slope > 0 ? "Slight Increasing Tendency (Not Statistically Significant)" : "Slight Decreasing Tendency (Not Statistically Significant)";
    }

    return {
      slope: round(slope, 3),
      intercept: round(intercept, 2),
      r: round(r, 4),
      rSquared: round(rSquared, 4),
      tStat: round(tStat, 3),
      pValue: round(pValue, 4),
      isSignificant,
      direction,
      predicted: xs.map((x) => round(slope * x + intercept, 2))
    };
  }

  /**
   * Non-parametric Mann-Kendall Trend Test + Sen's Slope Estimator
   */
  function mannKendallTest(ys) {
    const n = ys.length;
    if (n < 4) {
      return { S: 0, z: 0, pValue: 1, senSlope: 0, isSignificant: false, trendLabel: "Insufficient Data" };
    }

    let S = 0;
    const slopes = [];
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const diff = ys[j] - ys[i];
        if (diff > 0) S += 1;
        else if (diff < 0) S -= 1;
        slopes.push(diff / (j - i));
      }
    }

    // Tie correction for Var(S)
    const counts = new Map();
    for (const v of ys) counts.set(v, (counts.get(v) || 0) + 1);
    let tieSum = 0;
    for (const t of counts.values()) {
      if (t > 1) tieSum += t * (t - 1) * (2 * t + 5);
    }

    const varS = (n * (n - 1) * (2 * n + 5) - tieSum) / 18;
    let z = 0;
    if (varS > 0) {
      if (S > 0) z = (S - 1) / Math.sqrt(varS);
      else if (S < 0) z = (S + 1) / Math.sqrt(varS);
    }
    const pValue = 2 * (1 - normalCdf(Math.abs(z)));
    const senSlope = median(slopes);
    const isSignificant = pValue < 0.05;

    let trendLabel = "No Significant Trend (p >= 0.05)";
    if (isSignificant) {
      trendLabel = z > 0 ? "Significant Upward Trend (p < 0.05)" : "Significant Downward Trend (p < 0.05)";
    }

    return {
      S,
      z: round(z, 3),
      pValue: round(pValue, 4),
      senSlope: round(senSlope, 3),
      isSignificant,
      trendLabel
    };
  }

  /**
   * IMD Percentage Departure from Normal:
   * Anomaly % = ((Observed - BaselineMean) / BaselineMean) * 100
   */
  function computeAnomalyPct(observed, baselineMean) {
    if (!baselineMean || baselineMean === 0) return 0;
    return ((observed - baselineMean) / baselineMean) * 100;
  }

  /**
   * IMD Rainfall Departure Categories:
   * Large Excess (>= +60%), Excess (+20% to <+60%), Normal (>-20% to <+20%),
   * Deficient (>-60% to <=-20%), Large Deficient (>-100% to <=-60%), No Rain (-100%)
   */
  function classifyIMDAnomaly(pctDeparture) {
    if (pctDeparture >= 60) {
      return { code: "LE", label: "Large Excess", severity: "high-wet", color: "#1d4ed8" };
    }
    if (pctDeparture >= 20) {
      return { code: "E", label: "Excess", severity: "wet", color: "#0284c7" };
    }
    if (pctDeparture > -20) {
      return { code: "N", label: "Normal", severity: "normal", color: "#15803d" };
    }
    if (pctDeparture > -60) {
      return { code: "D", label: "Deficient", severity: "dry", color: "#d97706" };
    }
    if (pctDeparture > -100) {
      return { code: "LD", label: "Large Deficient", severity: "high-dry", color: "#dc2626" };
    }
    return { code: "NR", label: "No Rain", severity: "no-rain", color: "#7f1d1d" };
  }

  function computeZScore(observed, baselineMean, baselineSd) {
    if (!baselineSd || baselineSd === 0) return 0;
    return (observed - baselineMean) / baselineSd;
  }

  /**
   * Compute full statistics on an array of annual records (can be filtered subset).
   */
  function summarizeAnnualRecords(records, valueKey = "annualMm") {
    if (!records || records.length === 0) {
      return null;
    }
    const years = records.map((r) => r.year);
    const values = records.map((r) => r[valueKey]);
    const m = mean(values);
    const med = median(values);
    const variance = sampleVariance(values);
    const sd = standardDeviation(values);
    const rng = rangeStats(values);
    const cv = coefficientOfVariation(values);

    let wettest = records[0];
    let driest = records[0];
    for (const r of records) {
      if (r[valueKey] > wettest[valueKey]) wettest = r;
      if (r[valueKey] < driest[valueKey]) driest = r;
    }

    const avgMonths = new Array(12).fill(0);
    for (const r of records) {
      for (let i = 0; i < 12; i++) {
        avgMonths[i] += r.months[i] || 0;
      }
    }
    for (let i = 0; i < 12; i++) avgMonths[i] /= records.length;

    const pciInfo = precipitationConcentrationIndex(avgMonths);
    const avgAnnualTotal = mean(records.map((r) => r.annualMm));
    const avgMonsoon = mean(records.map((r) => r.monsoonJJAS));
    const monsoonSharePct = avgAnnualTotal > 0 ? (avgMonsoon / avgAnnualTotal) * 100 : 0;
    const avgRainyDays = mean(records.map((r) => r.rainyDays || 0));

    const reg = linearRegression(years, values);
    const mk = mannKendallTest(values);
    const ma5 = movingAverage(values, 5);

    const imdCounts = { LE: 0, E: 0, N: 0, D: 0, LD: 0, NR: 0 };
    const enrichedSeries = records.map((r, idx) => {
      const val = r[valueKey];
      const anomalyPct = computeAnomalyPct(val, m);
      const imd = classifyIMDAnomaly(anomalyPct);
      const zScore = computeZScore(val, m, sd);
      imdCounts[imd.code] += 1;
      return {
        ...r,
        selectedValue: round(val, 2),
        anomalyPct: round(anomalyPct, 2),
        zScore: round(zScore, 2),
        imd,
        ma5: ma5[idx]
      };
    });

    return {
      count: records.length,
      startYear: years[0],
      endYear: years[years.length - 1],
      mean: round(m, 2),
      median: round(med, 2),
      variance: round(variance, 2),
      sd: round(sd, 2),
      min: round(rng.min, 2),
      max: round(rng.max, 2),
      range: round(rng.span, 2),
      cv: round(cv, 2),
      monsoonSharePct: round(monsoonSharePct, 2),
      avgRainyDays: round(avgRainyDays, 1),
      pci: pciInfo.pci,
      pciClassification: pciInfo.classification,
      wettestYear: { year: wettest.year, value: round(wettest[valueKey], 2) },
      driestYear: { year: driest.year, value: round(driest[valueKey], 2) },
      regression: reg,
      mannKendall: mk,
      imdCounts,
      monthlyAverages: avgMonths.map((v, i) => ({
        month: i + 1,
        monthName: MONTH_NAMES[i],
        meanMm: round(v, 2)
      })),
      series: enrichedSeries
    };
  }

  /**
   * "What Changed?" Period A vs Period B Mathematical Comparison
   */
  function comparePeriods(recordsA, recordsB, labelA = "Period A", labelB = "Period B", valueKey = "annualMm") {
    const statsA = summarizeAnnualRecords(recordsA, valueKey);
    const statsB = summarizeAnnualRecords(recordsB, valueKey);
    if (!statsA || !statsB) return null;

    function row(metric, unit, valA, valB) {
      const absChange = round(valB - valA, 2);
      const pctChange = valA !== 0 ? round(((valB - valA) / valA) * 100, 2) : null;
      return { metric, unit, valA: round(valA, 2), valB: round(valB, 2), absChange, pctChange };
    }

    const rows = [
      row("Mean Rainfall", "mm", statsA.mean, statsB.mean),
      row("Median Rainfall", "mm", statsA.median, statsB.median),
      row("Standard Deviation", "mm", statsA.sd, statsB.sd),
      row("Coefficient of Variation (CV)", "%", statsA.cv, statsB.cv),
      row("Monsoon Contribution (JJAS)", "%", statsA.monsoonSharePct, statsB.monsoonSharePct),
      row("Concentration Index (PCI)", "index", statsA.pci, statsB.pci),
      row("Mean Rainy Days (>=2.5 mm)", "days", statsA.avgRainyDays, statsB.avgRainyDays),
      row("Wettest Year Total", "mm", statsA.wettestYear.value, statsB.wettestYear.value),
      row("Driest Year Total", "mm", statsA.driestYear.value, statsB.driestYear.value)
    ];

    return {
      labelA,
      labelB,
      statsA,
      statsB,
      rows
    };
  }

  /**
   * Decade-wise breakdown for variability and mean comparison
   */
  function decadeBreakdown(annualRecords, valueKey = "annualMm") {
    const groups = new Map();
    for (const r of annualRecords) {
      const decStart = Math.floor(r.year / 10) * 10;
      if (!groups.has(decStart)) groups.set(decStart, []);
      groups.get(decStart).push(r);
    }
    const result = [];
    for (const [decStart, recs] of [...groups.entries()].sort((a, b) => a[0] - b[0])) {
      const minY = recs[0].year;
      const maxY = recs[recs.length - 1].year;
      const summary = summarizeAnnualRecords(recs, valueKey);
      result.push({
        decadeLabel: `${minY}–${maxY}`,
        yearsCount: recs.length,
        mean: summary.mean,
        sd: summary.sd,
        cv: summary.cv,
        monsoonSharePct: summary.monsoonSharePct,
        pci: summary.pci,
        wettestYear: summary.wettestYear,
        driestYear: summary.driestYear
      });
    }
    return result;
  }

  /**
   * Monthly Climatology across all years (Mean, SD, CV, Min, Max per month 1..12)
   */
  function monthlyClimatology(annualRecords) {
    return MONTH_NAMES.map((name, idx) => {
      const vals = annualRecords.map((r) => r.months[idx] || 0);
      const m = mean(vals);
      const sd = standardDeviation(vals);
      const rng = rangeStats(vals);
      const cv = coefficientOfVariation(vals);
      return {
        month: idx + 1,
        monthName: name,
        shortName: name.slice(0, 3),
        mean: round(m, 2),
        median: round(median(vals), 2),
        sd: round(sd, 2),
        cv: round(cv, 2),
        min: round(rng.min, 2),
        max: round(rng.max, 2)
      };
    });
  }

  /**
   * Extract a specific month (1..12) series as annual-like records for trend/anomaly analysis
   */
  function extractMonthSeries(annualRecords, monthNum) {
    const idx = monthNum - 1;
    return annualRecords.map((r) => ({
      ...r,
      selectedMonthValue: round(r.months[idx] || 0, 2)
    }));
  }

  /**
   * Parse uploaded CSV text (supports either year,annual_mm or year,month,rainfall_mm)
   */
  function parseCustomCSV(csvText) {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length < 2) {
      throw new Error("CSV must have a header row and at least one data row.");
    }

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ""));
    const yearIdx = headers.findIndex((h) => h === "year");
    if (yearIdx === -1) {
      throw new Error("CSV must include a 'year' column.");
    }

    const monthIdx = headers.findIndex((h) => h === "month");
    const rainIdx = headers.findIndex((h) =>
      ["rainfall_mm", "precipitation_mm", "annual_mm", "rainfall", "rain_mm"].includes(h)
    );
    if (rainIdx === -1) {
      throw new Error("CSV must include a rainfall column (e.g. 'rainfall_mm' or 'annual_mm').");
    }

    if (monthIdx !== -1) {
      const byYear = new Map();
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        const y = Number(cols[yearIdx]);
        const m = Number(cols[monthIdx]);
        const val = Number(cols[rainIdx]);
        if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12 || !Number.isFinite(val)) {
          continue;
        }
        if (!byYear.has(y)) byYear.set(y, new Array(12).fill(0));
        byYear.get(y)[m - 1] = Math.max(0, val);
      }

      const annual = [...byYear.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([year, months]) => {
          const total = round(sum(months), 2);
          const winterJF = round(months[0] + months[1], 2);
          const preMonsoonMAM = round(months[2] + months[3] + months[4], 2);
          const monsoonJJAS = round(months[5] + months[6] + months[7] + months[8], 2);
          const postMonsoonOND = round(months[9] + months[10] + months[11], 2);
          const pciObj = precipitationConcentrationIndex(months);
          return {
            year,
            annualMm: total,
            winterJF,
            preMonsoonMAM,
            monsoonJJAS,
            postMonsoonOND,
            monsoonSharePct: total > 0 ? round((monsoonJJAS / total) * 100, 2) : 0,
            pci: pciObj.pci,
            rainyDays: 0,
            maxDailyMm: 0,
            months
          };
        });
      if (annual.length === 0) throw new Error("No valid year/month rainfall rows found.");
      return annual;
    } else {
      const annual = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        const y = Number(cols[yearIdx]);
        const val = Number(cols[rainIdx]);
        if (!Number.isInteger(y) || !Number.isFinite(val)) continue;
        annual.push({
          year: y,
          annualMm: round(Math.max(0, val), 2),
          winterJF: 0,
          preMonsoonMAM: 0,
          monsoonJJAS: 0,
          postMonsoonOND: 0,
          monsoonSharePct: 0,
          pci: 0,
          rainyDays: 0,
          maxDailyMm: 0,
          months: new Array(12).fill(0)
        });
      }
      annual.sort((a, b) => a.year - b.year);
      if (annual.length === 0) throw new Error("No valid annual rainfall rows found.");
      return annual;
    }
  }

  return {
    MONTH_NAMES,
    SEASONS,
    round,
    sum,
    mean,
    median,
    sampleVariance,
    standardDeviation,
    rangeStats,
    coefficientOfVariation,
    precipitationConcentrationIndex,
    movingAverage,
    linearRegression,
    mannKendallTest,
    computeAnomalyPct,
    classifyIMDAnomaly,
    computeZScore,
    summarizeAnnualRecords,
    comparePeriods,
    decadeBreakdown,
    monthlyClimatology,
    extractMonthSeries,
    parseCustomCSV
  };
});
