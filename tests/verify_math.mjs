/**
 * Automated verification test suite for math_engine.js and decision_support.js
 * Also prints verified Jammu (1981-2025) findings summary.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const M = require("../js/math_engine.js");
const DS = require("../js/decision_support.js");
const M102 = require("../js/ufddpc102_math.js");

// 1. Unit tests on known mathematical vectors
assert.equal(M.round(M.mean([10, 20, 30, 40]), 2), 25);
assert.equal(M.round(M.median([10, 40, 20, 30]), 2), 25);
assert.equal(M.round(M.median([10, 40, 20]), 2), 20);
assert.equal(M.round(M.sampleVariance([2, 4, 4, 4, 5, 5, 7, 9]), 4), 4.5714);
assert.equal(M.round(M.standardDeviation([2, 4, 4, 4, 5, 5, 7, 9]), 4), 2.1381);
assert.equal(M.round(M.coefficientOfVariation([100, 100, 100]), 2), 0);

// Perfect uniform 12-month PCI should be 100/12 = 8.33
const uniformPCI = M.precipitationConcentrationIndex(new Array(12).fill(100));
assert.equal(uniformPCI.pci, 8.33);
assert.equal(uniformPCI.classification, "Uniform");

// Exact linear regression: y = 2x + 5
const reg = M.linearRegression([1, 2, 3, 4, 5], [7, 9, 11, 13, 15]);
assert.equal(reg.slope, 2);
assert.equal(reg.intercept, 5);
assert.equal(reg.rSquared, 1);
assert.equal(reg.isSignificant, true);

// IMD Anomaly classification boundaries
assert.equal(M.classifyIMDAnomaly(65).code, "LE");
assert.equal(M.classifyIMDAnomaly(25).code, "E");
assert.equal(M.classifyIMDAnomaly(0).code, "N");
assert.equal(M.classifyIMDAnomaly(-19.5).code, "N");
assert.equal(M.classifyIMDAnomaly(-20).code, "D");
assert.equal(M.classifyIMDAnomaly(-65).code, "LD");
assert.equal(M.classifyIMDAnomaly(-100).code, "NR");

// CSV parser test
const csvSample = "year,month,rainfall_mm\n2020,1,50\n2020,7,350\n2021,1,40\n2021,7,300\n";
const parsed = M.parseCustomCSV(csvSample);
assert.equal(parsed.length, 2);
assert.equal(parsed[0].annualMm, 400);
assert.equal(parsed[1].annualMm, 340);

// 2. Run on actual verified Jammu 1981-2025 dataset
const dataset = JSON.parse(
  fs.readFileSync(path.resolve("data/jammu_rainfall_summary.json"), "utf8")
);
assert.equal(dataset.annual.length, 45);

const exec = DS.generateExecutiveFindings(dataset.annual);
const full = exec.full;

// 3. UFDDPC102 (Mathematics Without Phobia) Verification Tests
const venn = M102.computeVennAnalysis(dataset.annual);
const vennSum =
  venn.counts.onlyA +
  venn.counts.onlyB +
  venn.counts.onlyC +
  venn.counts.AB_notC +
  venn.counts.AC_notB +
  venn.counts.BC_notA +
  venn.counts.ABC +
  venn.counts.outside;
assert.equal(vennSum, 45);
assert.equal(venn.deMorganCheck.holds, true);

const truth = M102.generateLogicTruthTable();
assert.equal(truth.length, 8);

const sw1988 = M102.evaluateSwitchingLogic(
  dataset.annual.find((r) => r.year === 1988),
  full.mean
);
assert.equal(sw1988.outputs.floodWatchSwitch, true);
assert.equal(sw1988.outputs.droughtSwitch, false);

const sched = M102.buildWaterSchedulingModel(dataset.annual);
assert.equal(sched.monthlyPlan.length, 12);
assert.ok(sched.minSlotsRequired >= 2);

const tsp = M102.solveJammuInspectionTSP(0);
assert.equal(tsp.totalPermutationsChecked, 24);
assert.ok(tsp.optimal.distanceKm <= tsp.nearestNeighbor.distanceKm);

assert.equal(M102.convertBaseWithSteps(1280, 2).result, "10100000000");
assert.equal(M102.convertBaseWithSteps(1280, 8).result, "2400");
assert.equal(M102.convertBaseWithSteps(1280, 16).result, "500");

assert.equal(M102.modularMonthOffset(10, 4).targetMonth, 2); // Oct + 4 = Feb

const rsa = M102.rsaDemo(1420, 61, 53);
assert.equal(rsa.verified, true);
assert.equal(rsa.edModPhi, 1);

console.log("=== ALL UNIT TESTS (CORE + UFDDPC102) PASSED ===");
console.log("\n=== UFDDPC102 SUMMARY ===");
console.log(`Venn Counts: |A|=${venn.counts.A}, |B|=${venn.counts.B}, |C|=${venn.counts.C}, DeMorgan=${venn.deMorganCheck.lhs}==${venn.deMorganCheck.rhs}`);
console.log(`TSP Optimal Tour: ${tsp.optimal.tourNames.join(" -> ")} (${tsp.optimal.distanceKm} km) vs NN (${tsp.nearestNeighbor.distanceKm} km)`);
console.log(`RSA Demo (p=61, q=53, n=${rsa.n}): M=1420 -> C=${rsa.cipher} -> M'=${rsa.decrypted}`);
console.log("\n=== VERIFIED JAMMU RAINFALL FINDINGS (1981-2025) ===");
console.log(`Years: ${full.startYear}-${full.endYear} (${full.count} years)`);
console.log(`Mean Annual: ${full.mean} mm | Median: ${full.median} mm`);
console.log(`Sample SD: ${full.sd} mm | Variance: ${full.variance} | CV: ${full.cv}%`);
console.log(`Range: ${full.min} to ${full.max} mm (Span: ${full.range} mm)`);
console.log(`Wettest Year: ${full.wettestYear.year} (${full.wettestYear.value} mm)`);
console.log(`Driest Year: ${full.driestYear.year} (${full.driestYear.value} mm)`);
console.log(`Monsoon (JJAS) Share: ${full.monsoonSharePct}% (Mean: ${exec.monsoon.mean} mm)`);
console.log(`Annual PCI: ${full.pci} (${full.pciClassification})`);
console.log(`Avg Rainy Days (>=2.5mm): ${full.avgRainyDays} days/yr`);
console.log(`OLS Trend: ${full.regression.slope} mm/yr, R^2=${full.regression.rSquared}, p=${full.regression.pValue}`);
console.log(`Mann-Kendall: S=${full.mannKendall.S}, z=${full.mannKendall.z}, p=${full.mannKendall.pValue}, Sen's Slope=${full.mannKendall.senSlope} mm/yr`);
console.log(`IMD Counts:`, full.imdCounts);
console.log("\nDecade Breakdown:");
for (const d of exec.decades) {
  console.log(`  ${d.decadeLabel} (${d.yearsCount}y): Mean=${d.mean} mm, SD=${d.sd} mm, CV=${d.cv}%, Monsoon=${d.monsoonSharePct}%`);
}
console.log("\nPeriod Comparison (Half 1 vs Half 2):");
for (const r of exec.halfComparison.rows) {
  console.log(`  ${r.metric}: ${r.valA} -> ${r.valB} (${r.pctChange}%)`);
}
