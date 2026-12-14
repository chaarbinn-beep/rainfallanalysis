# Project Report Draft — `UFDDPC102` (Mathematics Without Phobia)

**Title:** *Mathematical Analysis and Decision Modeling for Rainfall Variability in Jammu*  
**Course:** `UFDDPC102` — *Mathematics Without Phobia* (FYUGP Design Your Degree, Semester 1, University of Jammu)  
**Study Area:** Jammu, India (`32.7266° N, 74.8570° E`) · **Data Span:** `1981–2025` (`45` years; `16,436` daily records; `0` missing)

---

## 1. Problem Identification & Polya's Step 1 (*Understand the Problem*)

Jammu depends on seasonal rainfall for agriculture and water storage while facing flood and drainage risks during intense monsoon spells. Historical data shows that planning around a single average (`1,280.44 mm/yr`) fails in practice:
- Annual rainfall swung from **`834.1 mm` (2009)** to **`2,126.7 mm` (1988)** (a span of `1,292.6 mm`).
- **`61.57%`** of annual rain falls in just four monsoon months (`June–September`).
- **`15` out of `45` years (`33.3%`)** departed outside the normal IMD band, and mean rainfall declined by **`-17.27%`** between `1981–2002` and `2003–2025`.

**Objective:** Model and solve Jammu's rainfall variability, anomaly classification, seasonal scheduling, inspection routing, and alert verification using transparent mathematical formulas and all four units of **`UFDDPC102: Mathematics Without Phobia`**.

---

## 2. Methodology via Polya's Four Steps (*UFDDPC102 Unit 1*)

1. **Understand the Problem:** Identify instability (`CV = 21.32%`), monsoon concentration (`PCI = 14.5`), and blind scheduling/planning gaps in Jammu.
2. **Devise a Plan:**
   - Apply **Estimation & Statistical Formulas** (Mean, Median, Sample SD, CV, PCI, Anomaly %, $z$-score, OLS Linear Regression, Mann–Kendall & Sen's Slope).
   - Apply **Set Theory, Venn Diagrams & Boolean Switching Circuits** (Unit 2) to classify years and formalize alert rules.
   - Apply **Graph Coloring Scheduling & Travelling Salesman Path Finding** (Unit 3) to schedule monthly water operations and optimize a 5-station inspection route.
   - Apply **Number Base Conversions, Modular Arithmetic ($\pmod{12}$), and RSA Encryption** (Unit 4) to represent and protect alert data.
3. **Carry Out the Plan:** Implement every formula transparently with live substitution in `js/math_engine.js` and `js/ufddpc102_math.js`.
4. **Look Back & Check:** Verify every equation via `tests/verify_math.mjs` (unit tests on known mathematical vectors, De Morgan's Law, TSP optimality, RSA round-trip) and manual Excel verification on `data/jammu_annual_1981_2025.csv`.

---

## 3. Core Mathematical Formulas & Computed Jammu Results

### A. Descriptive, Dispersion & Trend Formulas
- **Arithmetic Mean:** $\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i = \frac{57619.8}{45} = 1,280.44\text{ mm}$ (Median: $1,297.4\text{ mm}$)
- **Sample Variance & SD:** $s^2 = \frac{\sum (x_i - \bar{x})^2}{n-1} = 74,543.54\text{ mm}^2 \implies s = \sqrt{s^2} = 273.03\text{ mm}$
- **Coefficient of Variation:** $\text{CV} = \frac{s}{\bar{x}} \times 100 = \frac{273.03}{1280.44} \times 100 = 21.32\%$
- **Oliver (1980) PCI:** $\text{PCI} = 100 \times \frac{\sum_{i=1}^{12} p_i^2}{(\sum_{i=1}^{12} p_i)^2} = 14.5$ (*Moderate Seasonality*)
- **IMD Percentage Departure & $z$-score:**
  $$\text{Anomaly \%} = \frac{\text{Observed} - \bar{x}}{\bar{x}} \times 100, \qquad z = \frac{\text{Observed} - \bar{x}}{s}$$
  - *Example 1988 (Wettest):* $2,126.7\text{ mm} \implies +66.09\%$ (**Large Excess**), $z = +3.10$
  - *Example 2009 (Driest):* $834.1\text{ mm} \implies -34.86\%$ (**Deficient**), $z = -1.63$
- **OLS Regression & Mann–Kendall Trend (`1981–2025`):**
  - OLS Slope $\beta_1 = -9.47\text{ mm/yr}$ ($R^2 = 0.2075, p = 0.0017$)
  - Mann–Kendall $S = -292, z = -2.847, p = 0.0044$, Sen's Slope $= -8.638\text{ mm/yr}$
- **Art of Estimation:**
  - Midrange Estimate $= \frac{834.1 + 2126.7}{2} = 1,480.4\text{ mm}$ (Relative Error $= 15.62\%$ vs. exact mean $1,280.44\text{ mm}$)
  - IMD Normal Band Estimate $= \bar{x}(1 \pm 0.20) = [1,024.35\text{ mm}, 1,536.53\text{ mm}]$

---

### B. Logic, Set Theory & Switching Circuits (*UFDDPC102 Unit 2*)
Let Universal Set $U$ = all `45` years (`1981–2025`):
- Set $A$ = Non-Normal IMD Years ($|\text{Anomaly \%}| \ge 20\%$) $\implies |A| = 15$
- Set $B$ = Recent Era (`Year >= 2003`) $\implies |B| = 23$
- Set $C$ = Below-Median Rainy Days ($< 82\text{ days/yr}$) $\implies |C| = 22$
- **De Morgan's Law Proof:** $|(A \cup B)'| = |U| - |A \cup B| = 45 - 32 = 13$, and $|A' \cap B'| = 13$. Hence $(A \cup B)' = A' \cap B'$ holds identically (`13 == 13`).
- **Boolean Switching Circuits:**
  - Inputs: $P$ (`Anomaly <= -20%`), $Q$ (`Anomaly >= +20%`), $R$ (`Monsoon Share >= 65%`)
  - Drought Circuit (Series): $S_1 = P \land \neg Q$
  - Flood-Watch Circuit (Parallel-Series): $S_2 = Q \lor (R \land \neg P)$
  - Normal Operations Circuit (Series): $S_3 = \neg P \land \neg Q$

---

### C. Scheduling & Path Finding (*UFDDPC102 Unit 3*)
- **12-Month Water & Drain Scheduling:** Maps monthly climatology (`Jul–Aug` peak vs. `Apr–May` and `Oct–Dec` dry periods) into non-conflicting maintenance/harvesting/irrigation schedules.
- **Graph Coloring for Crew Scheduling:** Models 5 competing tasks (`T1–T5`) as a conflict graph and assigns minimum shift slots (`χ(G) <= 2` or `3` shifts).
- **Travelling Salesman Problem (TSP):** Evaluates all `(5 − 1)! = 24` Hamiltonian cycles across 5 Jammu hubs (`Jammu City`, `Nagrota`, `Samba`, `RS Pura`, `Akhnoor`).
  - **Exact Optimal Tour:** `Jammu City → Nagrota → Samba → RS Pura → Akhnoor → Jammu City` = **`162 km`**
  - **Nearest-Neighbor Greedy Heuristic:** **`165 km`** (demonstrates greedy heuristic gap of `+3 km`).

---

### D. Number Systems, Modular Arithmetic & RSA (*UFDDPC102 Unit 4*)
- **Base Conversions:** Expresses annual rainfall totals (e.g., `1280` mm) in Binary `(10100000000)₂`, Octal `(2400)₈`, and Hexadecimal `(500)₁₆` using division-by-base and positional expansion $\sum d_k b^k$.
- **Modular Arithmetic ($\pmod{12}$):** Cyclic month offset formula `((start − 1 + k) mod 12) + 1` (e.g., October + 4 months = February).
- **RSA Alert Encryption:** Using primes $p = 61, q = 53$:
  - $n = p \cdot q = 3233$, $\phi(n) = 60 \times 52 = 3120$, public exponent $e = 17$, private exponent $d = 2753$ ($17 \times 2753 \bmod 3120 = 1$).
  - Encrypting alert code $M = 1420$: $C = 1420^{17} \bmod 3233 = 1762$.
  - Decrypting: $M' = 1762^{2753} \bmod 3233 = 1420 = M$.

---

## 4. Bibliography *(UFDDPC102 & Data Sources)*
1. Angel, A. R., Abbott, C. D., & Runde, C. D. (2021). *A Survey of Mathematics with Applications* (11th Ed.). Pearson.
2. Blitzer, R. (2022). *Thinking Mathematically* (8th Ed.). Pearson.
3. Bagai, S., Habib, A., & Venkataraman, G. (2017). *A Bridge to Mathematics*. Sage Publications India.
4. Tannenbaum, P. (2021). *Excursions in Modern Mathematics* (10th Ed.). Pearson.
5. Smith, M. D. (2018). *Understanding Mathematics in the Digital Age*. Winchelsea Press.
6. Open-Meteo Historical Weather API (ERA5 Reanalysis, `1981–2025`) for Jammu (`32.7266° N, 74.8570° E`).
7. India Meteorological Department (IMD) — Rainfall departure classification, seasons, and rainy-day rule ($\ge 2.5\text{ mm}$).
8. Oliver, J. E. (1980). Monthly precipitation distribution: a comparative index. *The Professional Geographer*, 32(3), 300–309.
9. Mann, H. B. (1945), Kendall, M. G. (1975), & Sen, P. K. (1968) — Non-parametric trend and slope methods.
