# 6-Member Team Role Division & Viva Guide

**Course:** `UFDDPC102` — *Mathematics Without Phobia* (University of Jammu, FYUGP Semester 1)  
**Team:** Rassika & Sanvi (Maths Leads) · You & Kesar (IT Leads) · Member 5 & Member 6 (Supporting)

---

## 1. Rassika — Maths Lead 1 (Polya, Estimation, Dispersion & Trend Formulas)
- **Owns:** Tab 1 (*Math Formulas & Polya Method*), worked derivations in [js/ufddpc102_math.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/ufddpc102_math.js), and core dispersion/trend formulas in [js/math_engine.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/math_engine.js).
- **Viva Questions:**
  - *Walk through Polya's 4 Steps and Inductive vs. Deductive reasoning on Jammu's rainfall.*
  - *Derive Mean (`1,280.44 mm`), Sample SD (`273.03 mm`), CV (`21.32%`), PCI (`14.5`), and OLS/Mann–Kendall slopes (`-9.47` / `-8.638 mm/yr`).*

## 2. Sanvi — Maths Lead 2 (IMD Anomalies, Venn Set Overlap & "What Changed?")
- **Owns:** IMD departure categories and explainable planning rules in [js/decision_support.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/decision_support.js), 3-Set Venn Partition in [js/ufddpc102_math.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/ufddpc102_math.js), and Tab 4 (*"What Changed?"* comparator).
- **Viva Questions:**
  - *Explain IMD departure thresholds ($\pm 20\%$, $\pm 60\%$) using 1988 (`+66.09%`) and 2009 (`-34.86%`).*
  - *What does the 3-Set Venn overlap reveal about recent years (`2003–2025`) and rainy days?*

## 3. You — IT Lead 1 (Data Pipeline, Scheduling Model & Automated Verification)
- **Owns:** Data ingestion ([scripts/fetch_jammu_data.mjs](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/scripts/fetch_jammu_data.mjs)), 12-month water/drain scheduling model (`buildWaterSchedulingModel`), [server.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/server.js), and [tests/verify_math.mjs](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/tests/verify_math.mjs).
- **Viva Questions:**
  - *How were the 16,436 daily records validated (`0` missing, `0` negative, $\ge 2.5\text{ mm}$ rainy-day rule)?*
  - *How does monthly rainfall drive the 12-month drainage, storage, and irrigation schedule?*

## 4. Kesar — IT Lead 2 (Interactive Dashboard & SVG Visualizations)
- **Owns:** [index.html](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/index.html), [css/styles.css](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/css/styles.css), custom SVG charts & Venn diagram in [js/charts.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/charts.js), and [js/app.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/app.js).
- **Viva Questions:**
  - *Demonstrate live formula substitution (Tab 1), annual/anomaly charts (Tab 2), and Explorer filters (Tab 3).*
  - *Why build zero-dependency offline SVG visualizations?*

## 5. Member 5 (Supporting #1) — Data Curation & Excel Spot-Checks
- **Owns:** [data/jammu_annual_1981_2025.csv](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/data/jammu_annual_1981_2025.csv) & Tab 5 (*Observation Checker*).
- **Pre-Submission Check:** Verify `AVERAGE`, `STDEV.S`, `MAX`, `MIN` in Excel (`1,280.44 mm`, `273.03 mm`, `2,126.7 mm`, `834.1 mm`) and test sample readings in Tab 5.

## 6. Member 6 (Supporting #2) — Jammu Context, LaTeX Report & Bibliography
- **Owns:** [report/jammu_rainfall_report.tex](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/report/jammu_rainfall_report.tex), [report/jammu_rainfall_report.pdf](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/report/jammu_rainfall_report.pdf), slides, and Tab 5 (*Bibliography*).

---

## Shared Viva Baseline (Every Member Must Know These 4 Numbers)
1. **Mean Annual Rainfall:** `1,280.44 mm` (`1981–2025`)
2. **Coefficient of Variation (CV):** `21.32%` (`SD = 273.03 mm`)
3. **Wettest / Driest Year:** `1988` (`2,126.7 mm`) / `2009` (`834.1 mm`)
4. **Monsoon (`JJAS`) Share:** `61.57%` (`PCI = 14.5`)
