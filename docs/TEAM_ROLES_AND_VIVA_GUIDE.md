# 6-Member Team Role Division & `UFDDPC102` Viva Guide

**Course:** `UFDDPC102` — *Mathematics Without Phobia* (University of Jammu, FYUGP Semester 1)  
**Team:** Rassika & Sanvi (Maths Leads) · You & Kesar (IT Leads) · Member 5 & Member 6 (Supporting)

---

## 1. Rassika — Maths Lead 1 (Unit 1 & Core Formulas: Polya, Estimation, Dispersion & Trends)
- **Owns:** Tab 1 (*Math Formulas & Polya Method*), worked derivations in [js/ufddpc102_math.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/ufddpc102_math.js), and core dispersion/trend formulas in [js/math_engine.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/math_engine.js).
- **Viva Questions:**
  - *Walk through Polya's 4 Steps on Jammu's rainfall problem.*
  - *Explain the difference between Inductive and Deductive reasoning using our dataset.*
  - *Derive Mean (`1,280.44 mm`), Sample SD (`273.03 mm`), CV (`21.32%`), PCI (`14.5`), and OLS/Mann–Kendall slopes.*

## 2. Sanvi — Maths Lead 2 (Unit 2 & Unit 4: Venn Diagrams, Boolean Switching Circuits, Modular Math & RSA)
- **Owns:** Tab 2 (*Logic, Venn & Switching Circuits*) and Unit 4 mathematical proofs (`RSA`, `mod 12`, `De Morgan's Law`) in [js/ufddpc102_math.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/ufddpc102_math.js) + IMD anomalies in [js/decision_support.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/decision_support.js).
- **Viva Questions:**
  - *Prove De Morgan's Law `(A ∪ B)' = A' ∩ B'` on our 45-year sets (`13 == 13`).*
  - *Trace how the Boolean switching circuit `Q ∨ (R ∧ ¬P)` evaluates Flood Watch in 1988.*
  - *Show how RSA calculates `n`, `φ(n)`, `d`, and encrypts/decrypts `M = 1420` (`C = 1762`).*

## 3. You — IT Lead 1 (Unit 3 Math Implementation, Data Pipeline & Verification)
- **Owns:** Data ingestion ([scripts/fetch_jammu_data.mjs](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/scripts/fetch_jammu_data.mjs)), Scheduling/TSP algorithm & Base converter in [js/ufddpc102_math.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/ufddpc102_math.js), [server.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/server.js), and [tests/verify_math.mjs](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/tests/verify_math.mjs).
- **Viva Questions:**
  - *How does Graph Coloring schedule Jammu's 5 maintenance/water tasks without crew conflicts?*
  - *Why did Exact TSP (`162 km`) beat Nearest-Neighbor (`165 km`) across the 5 Jammu stations?*
  - *How do automated tests prove all formulas work without calculation bugs?*

## 4. Kesar — IT Lead 2 (Interactive Math Workbench, SVG Diagrams & Visualizations)
- **Owns:** [index.html](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/index.html), [css/styles.css](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/css/styles.css), custom SVG diagrams (Venn, Switching Circuit, TSP Graph, Trend/Anomaly Charts) in [js/charts.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/charts.js), and [js/app.js](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/js/app.js).
- **Viva Questions:**
  - *Demonstrate live formula substitution (Tab 1), live switching circuit animation (Tab 2), and period comparison (Tab 5).*
  - *Why did you build zero-dependency SVG visualizations rather than relying on external libraries?*

## 5. Member 5 (Supporting #1) — Base Conversions, Data Curation & Excel Spot-Checks
- **Owns:** [data/jammu_annual_1981_2025.csv](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/data/jammu_annual_1981_2025.csv), Tab 4 (*Base 2/8/16 conversions & mod 12 demo*), and Tab 6 (*Observation Checker*).
- **Pre-Submission Check:** Verify `AVERAGE`, `STDEV.S`, `MAX`, `MIN` in Excel (`1,280.44 mm`, `273.03 mm`, `2,126.7 mm`, `834.1 mm`) and verify `1280` in Base 2 (`10100000000`), Base 8 (`2400`), and Base 16 (`500`).

## 6. Member 6 (Supporting #2) — Jammu Context, Report Formatting, Slides & Bibliography
- **Owns:** Formatting [docs/PROJECT_REPORT_OUTLINE.md](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/docs/PROJECT_REPORT_OUTLINE.md) into the final report + PowerPoint slides with screenshots, and presenting the problem statement & `UFDDPC102` bibliography (Angel, Blitzer, Bagai, Tannenbaum, Open-Meteo, IMD).
