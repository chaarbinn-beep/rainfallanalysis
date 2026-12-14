# Jammu Rainfall Analysis — Mathematical Framework (`UFDDPC102`)

**Course:** `UFDDPC102` — *Mathematics Without Phobia* (University of Jammu, FYUGP Design Your Degree, Semester 1)  
**Study Area:** Jammu, J&K (`32.7266° N, 74.8570° E`) · **Dataset:** `1981–2025` (`45` years / `16,436` daily records)

This project puts **mathematical formulas and all 4 syllabus units of `UFDDPC102`** at the center, using a zero-install interactive web dashboard only as a transparent calculation and visualization workbench.

---

## Syllabus Alignment (`UFDDPC102` — Mathematics Without Phobia)

1. **Unit 1 — Critical Thinking, Polya's 4 Steps, Reasoning & Estimation:**
   - Worked step-by-step substitutions for Mean, Sample Variance & SD, Coefficient of Variation ($\text{CV}$), IMD Anomaly %, $z$-score, Oliver's $\text{PCI}$, and OLS Regression.
   - Inductive vs. Deductive reasoning proofs and Estimation Error % comparisons (`Midrange` & `Monsoon 60% rule-of-thumb`).
2. **Unit 2 — Logic, Set Theory, Venn Diagrams & Switching Circuits:**
   - Interactive 3-Set Venn Diagram (`45` years partitioned across Non-Normal $|A|=15$, Recent Era $|B|=23$, Below-Median Rainy Days $|C|=22$), Inclusion–Exclusion, and De Morgan's Law proof (`|(A ∪ B)'| = |A' ∩ B'| = 13`).
   - Live Boolean Switching Circuits (`AND`/`OR`/`NOT`) and 8-row Truth Table powering Drought, Flood-Watch, and Normal decisions.
3. **Unit 3 — Scheduling & Path Finding (TSP):**
   - 12-Month Water & Drain Scheduling Matrix + Graph Coloring Conflict Resolution across Jammu engineering tasks.
   - Exact Travelling Salesman Problem (`(5−1)! = 24` permutations) vs. Nearest-Neighbor Heuristic across 5 Jammu inspection stations (`162 km` optimal vs `165 km` greedy).
4. **Unit 4 — Number Systems, Modular Arithmetic & RSA Encryption:**
   - Base 2, Base 8, and Base 16 conversions with step-by-step remainder & positional proofs.
   - Cyclic calendar arithmetic ($\pmod{12}$) and step-by-step RSA encryption/decryption of rainfall alert codes (`p=61, q=53, n=3233, M=1420 → C=1762 → M'=1420`).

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
├── index.html                        # 6-tab math-first interactive workbench
├── server.js                         # Zero-dependency Node.js static server
├── css/styles.css                    # Academic styling & formula cards
├── js/
│   ├── math_engine.js                # Dispersion, PCI, OLS, Mann-Kendall, IMD anomalies
│   ├── ufddpc102_math.js             # Worked formulas, Venn, Logic, Scheduling/TSP, Base/RSA
│   ├── decision_support.js           # Explainable planning support
│   ├── charts.js                     # Custom SVG charts, Venn, Switching Circuit & TSP graph
│   └── app.js                        # Interactive UI controller
├── data/                             # Verified 1981–2025 Jammu CSV/JSON/JS files
├── scripts/fetch_jammu_data.mjs      # Open-Meteo ERA5 downloader & cleaner
├── tests/verify_math.mjs             # Unit tests for all math & UFDDPC102 modules
└── docs/
    ├── PROJECT_REPORT_OUTLINE.md     # Report aligned to UFDDPC102 syllabus
    └── TEAM_ROLES_AND_VIVA_GUIDE.md  # 6-member role split (Rassika, Sanvi, You, Kesar + 2)
```
