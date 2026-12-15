# Project Report Draft — Jammu Rainfall Mathematical Analysis

**Title:** *Mathematical Analysis and Decision Modeling for Rainfall Variability in Jammu*  
**Course:** `UFDDPC102` — *Mathematics Without Phobia* (FYUGP Design Your Degree, Semester 1, University of Jammu)  
**Study Area:** Jammu, India (`32.7266° N, 74.8570° E`) · **Data Span:** `1981–2025` (`45` years; `16,436` daily records; `0` missing)

---

## 1. Problem Identification & Polya's Step 1 (*Understand the Problem*)

Jammu depends on seasonal rainfall for agriculture and water storage while facing flood and drainage risks during intense monsoon spells. Historical data shows that planning around a single average (`1,280.44 mm/yr`) fails in practice:
- Annual rainfall swung from **`834.1 mm` (2009)** to **`2,126.7 mm` (1988)** (a span of `1,292.6 mm`).
- **`61.57%`** of annual rain falls in just four monsoon months (`June–September`).
- **`15` out of `45` years (`33.3%`)** departed outside the normal IMD band, and mean rainfall declined by **`-17.27%`** between `1981–2002` and `2003–2025`.

**Objective:** Model Jammu's rainfall variability, long-term trend, IMD anomaly classification, set overlaps, and seasonal water scheduling using transparent mathematical formulas.

---

## 2. Methodology via Polya's Four Steps

1. **Understand the Problem:** Identify instability (`CV = 21.32%`), monsoon concentration (`PCI = 14.5`), and blind planning gaps in Jammu.
2. **Devise a Plan:**
   - Apply **Estimation & Statistical Formulas** (Mean, Median, Sample SD, CV, PCI, Anomaly %, $z$-score, OLS Linear Regression, Mann–Kendall & Sen's Slope).
   - Apply **3-Set Venn Partitioning** to examine how abnormal departures, recent decades, and fewer rainy days overlap.
   - Apply **12-Month Water, Drainage & Irrigation Scheduling** derived directly from Jammu's monthly rainfall climatology.
3. **Carry Out the Plan:** Implement every formula transparently with live substitution in `js/math_engine.js` and `js/ufddpc102_math.js`.
4. **Look Back & Check:** Verify every equation via `tests/verify_math.mjs` and manual Excel verification on `data/jammu_annual_1981_2025.csv`.

---

## 3. Core Mathematical Formulas & Computed Jammu Results

- **Arithmetic Mean:** $\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i = \frac{57619.8}{45} = 1,280.44\text{ mm}$ (Median: $1,297.4\text{ mm}$)
- **Sample Variance & SD:** $s^2 = \frac{\sum (x_i - \bar{x})^2}{n-1} = 74,543.54\text{ mm}^2 \implies s = \sqrt{s^2} = 273.03\text{ mm}$
- **Coefficient of Variation:** $\text{CV} = \frac{s}{\bar{x}} \times 100 = \frac{273.03}{1280.44} \times 100 = 21.32\%$
- **Oliver (1980) PCI:** $\text{PCI} = 100 \times \frac{\sum_{i=1}^{12} p_i^2}{(\sum_{i=1}^{12} p_i)^2} = 14.5$ (*Moderate Seasonality*)
- **IMD Percentage Departure & $z$-score:**
  - *1988 (Wettest):* $2,126.7\text{ mm} \implies +66.09\%$ (**Large Excess**), $z = +3.10$, $\text{PCI} = 23.39$
  - *2009 (Driest):* $834.1\text{ mm} \implies -34.86\%$ (**Deficient**), $z = -1.635$, $\text{PCI} = 15.43$
- **OLS Regression & Mann–Kendall Trend (`1981–2025`):**
  - OLS Slope $\beta_1 = -9.47\text{ mm/yr}$ ($R^2 = 0.2075, p = 0.0017$)
  - Mann–Kendall $S = -292, z = -2.847, p = 0.0044$, Sen's Slope $= -8.638\text{ mm/yr}$
- **Art of Estimation:**
  - Midrange Estimate $= \frac{834.1 + 2126.7}{2} = 1,480.4\text{ mm}$ (Relative Error $= 15.62\%$ vs. exact mean $1,280.44\text{ mm}$)
  - IMD Normal Band Estimate $= \bar{x}(1 \pm 0.20) = [1,024.35\text{ mm}, 1,536.53\text{ mm}]$
- **3-Set Venn Overlap (`45` Years):**
  - $|A|$ (Non-Normal IMD) $= 15$, $|B|$ (Recent $\ge 2003$) $= 23$, $|C|$ (Rainy Days $< 82$) $= 22$; $15$ of $23$ recent years had below-median rainy days.
- **"What Changed?" (`1981–2002` vs. `2003–2025`):**
  - Mean dropped `-17.27%` (`1,404.40 mm` → `1,161.87 mm`); rainy days dropped `-7.13%` (`85.5` → `79.4 days/yr`).

---

## 4. Bibliography
1. Angel, A. R., Abbott, C. D., & Runde, C. D. (2021). *A Survey of Mathematics with Applications* (11th Ed.). Pearson.
2. Blitzer, R. (2022). *Thinking Mathematically* (8th Ed.). Pearson.
3. Bagai, S., Habib, A., & Venkataraman, G. (2017). *A Bridge to Mathematics*. Sage Publications India.
4. Tannenbaum, P. (2021). *Excursions in Modern Mathematics* (10th Ed.). Pearson.
5. Open-Meteo Historical Weather API (ERA5 Reanalysis, `1981–2025`) for Jammu (`32.7266° N, 74.8570° E`).
6. India Meteorological Department (IMD) — Rainfall departure classification, seasons, and rainy-day rule ($\ge 2.5\text{ mm}$).
7. Oliver, J. E. (1980). Monthly precipitation distribution: a comparative index. *The Professional Geographer*, 32(3), 300–309.
8. Mann, H. B. (1945), Kendall, M. G. (1975), & Sen, P. K. (1968) — Non-parametric trend and slope methods.
