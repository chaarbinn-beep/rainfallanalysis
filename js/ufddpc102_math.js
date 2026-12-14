/**
 * UFDDPC102 (Mathematics Without Phobia) Mathematical Module
 * Covers: Polya/Estimation/Step-by-Step Formulas, Set Theory & Venn Diagrams,
 * Propositional Logic & Switching Circuits, Scheduling & TSP Path Finding,
 * Number Systems (Base 2/8/16), Modular Arithmetic, and RSA Encryption.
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

  // =========================================================================
  // UNIT 1: ESTIMATION, POLYA'S STEPS & WORKED STEP-BY-STEP FORMULA PROOFS
  // =========================================================================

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

    // Sum of squared deviations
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

  // =========================================================================
  // UNIT 2: SET THEORY, VENN DIAGRAMS, SYLLOGISMS & SWITCHING CIRCUITS
  // =========================================================================

  /**
   * Computes exact 3-Set Venn Diagram partitions over the 45-year dataset:
   * Set A: Non-Normal IMD Years (|Anomaly %| >= 20%)
   * Set B: Recent Era Years (year >= 2003)
   * Set C: Below-Median Rainy-Day Years (rainyDays < medianRainyDays)
   */
  function computeVennAnalysis(annualRecords) {
    const summary = M.summarizeAnnualRecords(annualRecords, "annualMm");
    const medianRainy = M.median(annualRecords.map((r) => r.rainyDays || 0));
    const cutoffYear = annualRecords[Math.floor(annualRecords.length / 2)].year; // 2003 for 1981-2025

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
      const inA = r.imd.code !== "N"; // Outside IMD Normal (-20% < dep < +20%)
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
    const lhsDeMorgan = totalU - unionAB; // |(A ∪ B)'|
    const rhsDeMorgan = summary.series.filter(
      (r) => r.imd.code === "N" && r.year < cutoffYear
    ).length; // |A' ∩ B'|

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
      deMorganCheck: {
        lhs: lhsDeMorgan,
        rhs: rhsDeMorgan,
        holds: lhsDeMorgan === rhsDeMorgan
      },
      regions,
      syllogisms: [
        {
          premise1: "Major Premise: All years with Anomaly ≤ −20% are classified as Deficient (set D).",
          premise2: "Minor Premise: Year 2009 recorded 834.1 mm (−34.86% departure).",
          conclusion: "Deductive Conclusion: Therefore, 2009 ∈ D (Deficient rainfall year)."
        },
        {
          premise1: "Major Premise: All non-Normal years belong to A = {LE, E, D, LD, NR}.",
          premise2: `Minor Premise: ${setA.length} of ${totalU} years fall in A, and ${regions.BC_notA.length + regions.ABC.length} recent years have below-median rainy days.`,
          conclusion: "Set Insight: The intersection B ∩ C captures the post-2002 drying shift visually."
        }
      ]
    };
  }

  /**
   * Evaluates Propositional Logic & Switching Circuit Gates for a specific year
   * P = Deficient (Anomaly <= -20%)
   * Q = Excess / Flood-Watch (Anomaly >= +20%)
   * R = High Monsoon Concentration (Monsoon Share >= 65%)
   */
  function evaluateSwitchingLogic(yearRecord, baselineMean) {
    const anomalyPct = M.computeAnomalyPct(yearRecord.annualMm, baselineMean);
    const P = anomalyPct <= -20;
    const Q = anomalyPct >= 20;
    const R = (yearRecord.monsoonSharePct || 0) >= 65;

    // Switching circuits:
    // Drought Alert Circuit (Series: P AND NOT Q): S1 = P ∧ ¬Q
    const droughtSwitch = P && !Q;
    // Flood / Runoff Circuit (Parallel-Series: Q OR (R AND NOT P)): S2 = Q ∨ (R ∧ ¬P)
    const floodWatchSwitch = Q || (R && !P);
    // Normal Operations Circuit (Series: NOT P AND NOT Q): S3 = ¬P ∧ ¬Q
    const normalSwitch = !P && !Q;

    return {
      year: yearRecord.year,
      anomalyPct: M.round(anomalyPct, 2),
      monsoonSharePct: yearRecord.monsoonSharePct,
      inputs: { P, Q, R },
      outputs: {
        droughtSwitch,
        floodWatchSwitch,
        normalSwitch
      }
    };
  }

  function generateLogicTruthTable() {
    const rows = [];
    for (const P of [false, true]) {
      for (const Q of [false, true]) {
        for (const R of [false, true]) {
          // Physically P (<= -20%) and Q (>= +20%) are mutually exclusive,
          // but mathematically all 8 combinations exist in the Boolean truth table!
          const droughtSwitch = P && !Q;
          const floodWatchSwitch = Q || (R && !P);
          const normalSwitch = !P && !Q;
          rows.push({
            P: P ? 1 : 0,
            Q: Q ? 1 : 0,
            R: R ? 1 : 0,
            droughtSwitch: droughtSwitch ? 1 : 0,
            floodWatchSwitch: floodWatchSwitch ? 1 : 0,
            normalSwitch: normalSwitch ? 1 : 0,
            feasibleInReality: !(P && Q)
          });
        }
      }
    }
    return rows;
  }

  // =========================================================================
  // UNIT 3: MATHEMATICAL SCHEDULING (GRAPH COLORING) & PATH FINDING (TSP)
  // =========================================================================

  /**
   * Builds a 12-month Jammu Water & Drainage Scheduling Matrix + Conflict Coloring
   */
  function buildWaterSchedulingModel(annualRecords) {
    const clim = M.monthlyClimatology(annualRecords);

    // Rule-based seasonal classification derived directly from monthly mean rainfall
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

    // Graph Coloring Formulation for 5 conflicting field operations across Jammu
    // Two tasks have an edge (conflict) if they share the same limited engineering crew / water channel
    const tasks = [
      { id: "T1", name: "Pre-Monsoon Drain Desilting", window: "Apr–May", conflicts: ["T2", "T5"] },
      { id: "T2", name: "Canal Headworks Repair", window: "Apr–May", conflicts: ["T1", "T3"] },
      { id: "T3", name: "Monsoon Reservoir Capture", window: "Jul–Aug", conflicts: ["T2", "T4"] },
      { id: "T4", name: "Tawi Flood-Gate Monitoring", window: "Jul–Aug", conflicts: ["T3", "T5"] },
      { id: "T5", name: "Rabi Irrigation Allocation", window: "Oct–Dec", conflicts: ["T1", "T4"] }
    ];

    // Greedy Graph Coloring to find minimal non-conflicting schedule slots (shifts/crews)
    const slotNames = ["Slot 1 (Primary Shift)", "Slot 2 (Secondary Shift)", "Slot 3 (Reserve Shift)"];
    const assigned = {};
    for (const t of tasks) {
      const used = new Set(t.conflicts.map((c) => assigned[c]).filter((x) => x !== undefined));
      let color = 0;
      while (used.has(color)) color++;
      assigned[t.id] = color;
    }
    const chromaticUpper = Math.max(...Object.values(assigned)) + 1;

    const coloredTasks = tasks.map((t) => ({
      ...t,
      assignedSlotIndex: assigned[t.id],
      assignedSlotLabel: slotNames[assigned[t.id]] || `Slot ${assigned[t.id] + 1}`
    }));

    return {
      monthlyPlan,
      coloredTasks,
      minSlotsRequired: chromaticUpper
    };
  }

  /**
   * Applied Graph Path-Finding / Travelling Salesman Problem (TSP)
   * Illustrative Jammu Rain-Gauge & Drainage Inspection Tour across 5 local stations
   */
  const JAMMU_STATIONS = [
    { id: 0, name: "Jammu City (Tawi)", x: 180, y: 155 },
    { id: 1, name: "Nagrota", x: 255, y: 75 },
    { id: 2, name: "Samba", x: 340, y: 205 },
    { id: 3, name: "RS Pura", x: 145, y: 255 },
    { id: 4, name: "Akhnoor", x: 65, y: 115 }
  ];

  // Symmetric road-distance approximation matrix (km) between the 5 stations
  const JAMMU_DIST_MATRIX = [
    [0, 14, 40, 23, 28],
    [14, 0, 44, 36, 35],
    [40, 44, 0, 32, 65],
    [23, 36, 32, 0, 44],
    [28, 35, 65, 44, 0]
  ];

  function permute(arr) {
    if (arr.length <= 1) return [arr];
    const res = [];
    for (let i = 0; i < arr.length; i++) {
      const rest = arr.slice(0, i).concat(arr.slice(i + 1));
      for (const p of permute(rest)) res.push([arr[i], ...p]);
    }
    return res;
  }

  function tourDistance(tour, matrix) {
    let dist = 0;
    for (let i = 0; i < tour.length - 1; i++) {
      dist += matrix[tour[i]][tour[i + 1]];
    }
    return dist;
  }

  /**
   * Solves Exact Optimal TSP Tour (all (n-1)! = 24 permutations) AND Nearest-Neighbor Heuristic
   */
  function solveJammuInspectionTSP(startIdx = 0) {
    const n = JAMMU_STATIONS.length;
    const others = [];
    for (let i = 0; i < n; i++) {
      if (i !== startIdx) others.push(i);
    }

    // 1. Exact Brute-Force Optimal Tour
    const allPerms = permute(others);
    let bestTour = null;
    let bestDist = Infinity;
    const evaluatedTours = [];

    for (const p of allPerms) {
      const tour = [startIdx, ...p, startIdx];
      const d = tourDistance(tour, JAMMU_DIST_MATRIX);
      evaluatedTours.push({ tour, distanceKm: d });
      if (d < bestDist) {
        bestDist = d;
        bestTour = tour;
      }
    }

    // 2. Nearest-Neighbor Heuristic
    const visited = new Set([startIdx]);
    const nnTour = [startIdx];
    let curr = startIdx;
    while (visited.size < n) {
      let nextNode = -1;
      let minEdge = Infinity;
      for (let j = 0; j < n; j++) {
        if (!visited.has(j) && JAMMU_DIST_MATRIX[curr][j] < minEdge) {
          minEdge = JAMMU_DIST_MATRIX[curr][j];
          nextNode = j;
        }
      }
      visited.add(nextNode);
      nnTour.push(nextNode);
      curr = nextNode;
    }
    nnTour.push(startIdx);
    const nnDist = tourDistance(nnTour, JAMMU_DIST_MATRIX);

    const formatNames = (tour) => tour.map((idx) => JAMMU_STATIONS[idx].name);

    return {
      stations: JAMMU_STATIONS,
      matrix: JAMMU_DIST_MATRIX,
      totalPermutationsChecked: allPerms.length,
      optimal: {
        tourIndices: bestTour,
        tourNames: formatNames(bestTour),
        distanceKm: bestDist
      },
      nearestNeighbor: {
        tourIndices: nnTour,
        tourNames: formatNames(nnTour),
        distanceKm: nnDist
      },
      heuristicGapKm: nnDist - bestDist
    };
  }

  // =========================================================================
  // UNIT 4: NUMBER SYSTEMS (BASES), MODULAR ARITHMETIC & RSA ENCRYPTION
  // =========================================================================

  function convertBaseWithSteps(decimalInt, base) {
    const n = Math.max(0, Math.floor(Number(decimalInt)));
    const digits = "0123456789ABCDEF";
    if (![2, 8, 16].includes(base)) {
      throw new Error("Supported bases are 2, 8, and 16.");
    }
    if (n === 0) {
      return {
        decimal: 0,
        base,
        result: "0",
        steps: [{ dividend: 0, divisor: base, quotient: 0, remainder: "0" }],
        expansion: `0 × ${base}⁰ = 0`
      };
    }

    let curr = n;
    const steps = [];
    const remainders = [];
    while (curr > 0) {
      const q = Math.floor(curr / base);
      const r = curr % base;
      const rChar = digits[r];
      steps.push({ dividend: curr, divisor: base, quotient: q, remainder: rChar });
      remainders.push(rChar);
      curr = q;
    }

    const result = remainders.slice().reverse().join("");
    const terms = result
      .split("")
      .map((ch, idx) => {
        const power = result.length - 1 - idx;
        return `${parseInt(ch, base)}×${base}^${power}`;
      })
      .join(" + ");

    return {
      decimal: n,
      base,
      result,
      steps,
      expansion: `${terms} = ${n}`
    };
  }

  function isPrime(num) {
    if (!Number.isInteger(num) || num < 2) return false;
    if (num === 2) return true;
    if (num % 2 === 0) return false;
    for (let i = 3; i * i <= num; i += 2) {
      if (num % i === 0) return false;
    }
    return true;
  }

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x;
  }

  function modInverse(e, phi) {
    let t = 0;
    let newt = 1;
    let r = phi;
    let newr = e;
    while (newr !== 0) {
      const q = Math.floor(r / newr);
      [t, newt] = [newt, t - q * newt];
      [r, newr] = [newr, r - q * newr];
    }
    if (r > 1) return null;
    if (t < 0) t += phi;
    return t;
  }

  /**
   * BigInt modular exponentiation: (base^exp) mod mod
   */
  function modPow(base, exp, mod) {
    let b = BigInt(base) % BigInt(mod);
    let e = BigInt(exp);
    const m = BigInt(mod);
    let result = 1n;
    while (e > 0n) {
      if (e % 2n === 1n) result = (result * b) % m;
      e = e / 2n;
      b = (b * b) % m;
    }
    return Number(result);
  }

  /**
   * Full step-by-step RSA Encryption & Decryption demonstration for integer alert codes
   */
  function rsaDemo(messageInt, p = 61, q = 53) {
    if (!isPrime(p) || !isPrime(q) || p === q) {
      throw new Error("Both p and q must be distinct prime numbers.");
    }
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    const msg = Math.floor(Number(messageInt));
    if (!Number.isInteger(msg) || msg < 0 || msg >= n) {
      throw new Error(`Message integer M must satisfy 0 ≤ M < n (${n}).`);
    }

    // Pick standard small public exponent coprime to phi
    let e = 17;
    if (gcd(e, phi) !== 1) {
      e = 3;
      while (e < phi && gcd(e, phi) !== 1) e += 2;
    }
    const d = modInverse(e, phi);
    const cipher = modPow(msg, e, n);
    const decrypted = modPow(cipher, d, n);

    return {
      p,
      q,
      n,
      phi,
      e,
      d,
      message: msg,
      cipher,
      decrypted,
      verified: decrypted === msg,
      edModPhi: (e * d) % phi
    };
  }

  /**
   * Cyclic Modular Arithmetic (mod 12) for monthly season planning
   */
  function modularMonthOffset(startMonth, offsetMonths) {
    const m = Math.max(1, Math.min(12, Math.floor(Number(startMonth))));
    const k = Math.floor(Number(offsetMonths));
    // 0-indexed mod 12 then +1
    const zeroBased = (((m - 1 + k) % 12) + 12) % 12;
    const targetMonth = zeroBased + 1;
    return {
      startMonth: m,
      startName: M.MONTH_NAMES[m - 1],
      offsetMonths: k,
      targetMonth,
      targetName: M.MONTH_NAMES[targetMonth - 1],
      equation: `((${m} − 1 + ${k}) mod 12) + 1 = ${targetMonth} (${M.MONTH_NAMES[targetMonth - 1]})`
    };
  }

  return {
    estimationAnalysis,
    workedFormulasForYear,
    computeVennAnalysis,
    evaluateSwitchingLogic,
    generateLogicTruthTable,
    buildWaterSchedulingModel,
    solveJammuInspectionTSP,
    convertBaseWithSteps,
    isPrime,
    gcd,
    modInverse,
    modPow,
    rsaDemo,
    modularMonthOffset
  };
});
