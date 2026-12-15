# Jammu Rainfall Analysis — Mathematical Framework (`UFDDPC102`)

**Course:** `UFDDPC102` — *Mathematics Without Phobia* (University of Jammu, FYUGP Design Your Degree, Semester 1)  
**Study Area:** Jammu, J&K (`32.7266° N, 74.8570° E`) · **Dataset:** `1981–2025` (`45` years / `16,436` daily records)

This project puts **mathematical formulas and practical rainfall analysis** at the center, using a zero-install interactive web dashboard as a transparent calculation and decision-support workbench.

---

## Core Mathematical & Analytical Scope

1. **Polya's 4-Step Method, Reasoning & Estimation:**
   - Worked step-by-step substitutions for Mean, Sample Variance & SD, Coefficient of Variation ($\text{CV}$), IMD Anomaly %, $z$-score, Oliver's $\text{PCI}$, and OLS Regression.
   - Inductive vs. Deductive reasoning proofs and Estimation Error % comparisons (`Midrange`, `IMD ±20% Normal Band`, and `Monsoon 60% rule-of-thumb`).
2. **Trends, Anomalies & Rainfall Set Overlap (Venn Diagram):**
   - Annual time series with 5-year moving average, OLS linear regression ($p = 0.0017$), and non-parametric Mann–Kendall & Sen's slope ($p = 0.0044$).
   - 3-Set Venn Partition of all `45` years across Non-Normal (`|A| = 15`), Recent Era `≥ 2003` (`|B| = 23`), and Below-Median Rainy Days (`|C| = 22`).
3. **Explorer, Scheduling & "What Changed?" Comparator:**
   - Year / Season / Month explorer with explainable water and agriculture planning guidance.
   - 12-Month Jammu Water, Drainage & Irrigation Schedule derived directly from monthly rainfall averages and CV.
   - Period A vs. Period B comparator showing `% change` across 9 statistical parameters (`1981–2002` vs. `2003–2025`).
4. **Observation Checker & Custom CSV Support:**
   - Test any new rainfall observation against Jammu's 45-year baseline or upload a custom CSV.

---

## How to Run

### Option 1: Double-Click `index.html` (Offline)
Open `index.html` in Chrome, Edge, or Firefox.

### Option 2: Local Node.js Server
```bash
node server.js
```
Open `http://127.0.0.1:3000`.

### Run Automated Mathematical Verification
```bash
node tests/verify_math.mjs
```

---

## Project Structure

```text
maths rainfall analysis/
├── index.html                        # 5-tab rainfall math & decision-support workbench
├── server.js                         # Zero-dependency Node.js static server
├── css/styles.css                    # Academic styling & formula cards
├── js/
│   ├── math_engine.js                # Dispersion, PCI, OLS, Mann-Kendall, IMD anomalies
│   ├── ufddpc102_math.js             # Worked formulas, Polya/Estimation, Venn & Scheduling
│   ├── decision_support.js           # Explainable water & agricultural planning support
│   ├── charts.js                     # Custom SVG rainfall charts & Venn diagram
│   └── app.js                        # Interactive UI controller
├── data/                             # Verified 1981–2025 Jammu CSV/JSON/JS files
├── report/
│   ├── jammu_rainfall_report.tex     # MiKTeX LaTeX report source
│   ├── jammu_rainfall_report.pdf     # Compiled 17-page submission PDF
│   └── HOW_TO_COMPILE_IN_TEXSTUDIO.md
├── scripts/fetch_jammu_data.mjs      # Open-Meteo ERA5 downloader & cleaner
├── tests/verify_math.mjs             # Unit tests for all math & rainfall modules
└── docs/
    ├── PROJECT_REPORT_OUTLINE.md     # Report summary with verified 1981–2025 findings
    └── TEAM_ROLES_AND_VIVA_GUIDE.md  # 6-member role split (Rassika, Sanvi, You, Kesar + 2)
```
