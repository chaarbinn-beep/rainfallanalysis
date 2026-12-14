# How to Edit & Recompile Your Report in TeXworks (MiKTeX) or TeXstudio

Your LaTeX report and already-compiled PDF are in the `report/` folder:
- **LaTeX Source:** [report/jammu_rainfall_report.tex](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/report/jammu_rainfall_report.tex)
- **Compiled PDF:** [report/jammu_rainfall_report.pdf](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/report/jammu_rainfall_report.pdf)

---

## Step 1: Open in TeXworks (Included Automatically with MiKTeX)
1. Open **TeXworks** from the Windows Start Menu.
2. Open [report/jammu_rainfall_report.tex](file:///c:/Users/asus/Downloads/maths%20rainfall%20analysis/report/jammu_rainfall_report.tex) (**File → Open**).
3. On the **Title Page** (lines 48–62), fill in your placeholders:
   - Replace `[Roll No.]` with each member's University Roll Number.
   - Replace `[Your Name]`, `[Member 5 Name]`, `[Member 6 Name]`, and `[Mentor / Faculty Name]`.

---

## Step 2: Recompile to PDF
### In TeXworks:
1. In the top-left dropdown next to the green **Play** button, choose **`pdfLaTeX`** (not `pdfTeX`).
2. Click the green **Play (`Typeset`)** button (or press **`Ctrl + T`**) **twice**!
   - Running twice updates the **Table of Contents**, **List of Tables**, and **List of Figures** page numbers.

### In TeXstudio (if using TeXstudio):
1. Open `report/jammu_rainfall_report.tex`.
2. Ensure Default Compiler is **`PdfLaTeX`** (**Options → Configure TeXstudio → Build**).
3. Press **`F5` (Build & View)** **twice**.

---

## Note on MiKTeX Package Prompts
All required LaTeX packages (`geometry`, `amsmath`, `amssymb`, `booktabs`, `float`, `xcolor`, `tikz`, `fancyhdr`, `enumitem`, `hyperref`) have already been downloaded and cached on this PC during compilation, so TeXworks will recompile quickly offline.
