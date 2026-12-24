# Zambia's Energy Regulation Board Comprehensive Data Analysis

<h2> <i>Aim</i> </h2>		
<ul>
  <li> To conduct a Comprehensive Analysis of Zambia's Energy Regulation Board Petroleum Data from 2012 to 2026 and make forecasts.</li>
  <li> To build an Interactive web app to visualise results and Comprehensive Analysis.</li>
</ul>

<h2> <i>Results</i> </h2>		
<!--<ol>  
<li> What are the different petroleum products recorded in the data set?</li>
<li> How does the price change throughout the year (yearly trend) for each product?</li>
<li> What patterns do you notice over the 4 years?</li>
<li> How would you advise a government's national planning, energy, transportation, and finance departments to plan and set the prices ahead of time for either 3 months, 4 months, or six months or another alternative approach? Give factual and relevant logistical and economic reasons. Compare that to the current setup of monthly pump price reviews. </li>
<li> What is the average price for each product? </li>
<li> Are there correlations between different product prices? </li>
<li> What factors affect the price of petroleum products, and how do you recommend mitigating and planning for these? </li>
<li> How does the price of petroleum products in Zambia compare with those in other southern African countries? </li>
<li> Which businesses are most likely to be affected, how are they likely to be affected, and how can they mitigate and plan? </li>
<li>What is the overall impact of the monthly petroleum products price review on Zambia's economy in the short and long term? </li>
</ol>--!>

# Zambia Petroleum Products Price Analysis (2012–2026)
**Source Basis:** Official Energy Regulation Board (ERB) Zambia dataset (`PUMP AND WHOLESALE PRICES 2012-2026.xlsx`), ERB Pump Price Review Notices (2022–Dec 2026), ERB Uniform Pump Price Build-Up PDFs (2024–Oct 2026), ERB 2023 Annual Statistical Bulletin (`statBullet2023.pdf`), Bank of Zambia / ZamStats / World Bank / AfDB macroeconomic indicators, and GlobalPetrolPrices SADC benchmarks (Dec 2026).

> [!IMPORTANT]
> **Key Assumption Corrections & Data Transparency**
> 1. **Dataset span is 15 years, not 4 years — and the monthly review era is 5 years:** The workbook spans **January 2012 – December 2026** (180 monthly retail observations after appending official ERB Nov & Dec 2026 press releases; 178 monthly wholesale observations ending Oct 2026). Zambia's monthly pump price review regime has run for **5 full years (Jan 2022 – Dec 2026, n = 60 months)**, not 4 years. Both exact 4-year windows (`2022–2025` and `2023–2026`) plus the full 5-year and 15-year eras are reported below.
> 2. **External Google Docs / Google Sheets note:** The provided Google Docs/Sheets plugin CLIs (`gdocs`, `gsheets`) could not run in this session due to a missing/mismatched pinned CLI binary, and the Google Doc ID (`1kKC1Y9gOUSqlQlI5zwBhvgCk357`) appears truncated. All analysis here uses verified local ERB files and verified public sources — nothing was assumed or fabricated.
> 3. **2026 template anomaly discovered:** In ERB's published 2025–2026 Uniform Pump Price Build-Up PDFs, certain intermediate rows (*Ex Fuel Depot*, *ERB Fees*, and *VAT*) appear transposed between the Petrol and Diesel columns, while the final *Uniform Pump Price* reconciles accurately. Corrected component totals are used throughout this report.

---

## Step 1 & 2: Data Structure, Cleaning & Audit Summary

Raw records in `PUMP AND WHOLESALE PRICES 2012-2026.xlsx` contained **2 sheets**:
- `Wholesale Prices` (`A1:L190`): Year, Month, Petrol, Diesel, Kerosene, Jet A-1, HFO, LPG, Bitumen, Low Sulphur Gas oil (LSG). Ends **October 2026**.
- `Retail Prices ` (`A1:G187`): Year, Month, Petrol, Diesel, Kerosene, Jet A-1 (from Oct 2022), LSG (from Dec 2014). Ends **October 2026**.

**Cleaning & restructuring produced 22 logged audit actions** (saved in `analysis_output/data_audit_log.csv`), including:
- **Decimal typo fixed:** Wholesale `2018-02` Diesel recorded `73.99` (adjacent months `7.40` / `8.18`) → corrected to `7.40` (pre-revision duplicate row).
- **Single-digit typo fixed:** Wholesale `2025-01` Kerosene recorded `16.1876` (Dec 2024 was `26.1876`; Jan 2025 ERB notice confirmed Kerosene retail unchanged at `K28.67`) → corrected to `26.1876`.
- **Copy-paste errors nulled:** Wholesale `2026-08` and `2026-09` HFO, LPG, and Bitumen recorded `20.20` (matching July 2026 Petrol wholesale) → set to `NULL`.
- **Anomalous drop flagged:** Wholesale `2022-10` Petrol shows `13.80` while Retail rose `21.54 → 22.74` (flagged for verification against October 2022 PDF).
- **14 mid-month revision duplicates deduplicated:** Kept the end-of-month active revised price for strict 1-row-per-month time-series continuity.
- **2 missing months appended from official PDFs:** **November 2026** (`CurrentFuelPumpPricesNovember2026.pdf`) and **December 2026** (`CurrentFuelPumpPrices.pdf`, dated 30 Nov 2026).

Cleaned outputs: `analysis_output/cleaned_retail_prices_2012_2026.csv` and `cleaned_wholesale_prices_2012_2026.csv`.

---

## Step 3: Answers to All 10 Questions

### Q1. What are the different petroleum products recorded in the dataset?
Across the ERB pricing workbook and 2023 Statistical Bulletin, **8 petroleum products** are recorded in wholesale/production tables and **5 products** in national retail pump pricing:

| Product | Wholesale Sheet | Retail Pump Sheet | Notes & Primary Domestic Role (ERB 2023) |
| :--- | :---: | :---: | :--- |
| **Unleaded Petrol (Motor Spirit)** | Yes (2012–2026) | Yes (2012–2026) | 27.3% of total volume (1.63M L/day); **95.9% retail** consumer vehicles. |
| **Diesel (Gasoil)** | Yes (2012–2026) | Yes (2012–2026) | **68.0% of total volume** (3.61M L/day); 32.8% mining, 27.9% commercial, 39.4% retail. |
| **Low Sulphur Gas oil (LSG)** | Yes (May 2015–2026) | Yes (Dec 2014–2026) | Identical to standard Retail Diesel since Jan 2022. |
| **Kerosene (Illuminating Paraffin)** | Yes (2012–2026) | Yes (2012–2026) | 0.2% of volume; **91.9% retail** household lighting/cooking; excise-exempt & VAT-exempt. |
| **Jet A-1 (Aviation Turbine Fuel)** | Yes (2012–2026) | Yes (Oct 2022–2026) | 2.7% of volume (151k L/day); 100% non-mining aviation (KKIA, Ndola, Livingstone, Mfuwe). |
| **Heavy Fuel Oil (HFO)** | Yes (2012–Apr 2022) | No | 1.0% of volume; **92.7% mining** smelters/boilers; regular ERB pricing stopped after INDENI transition. |
| **Liquefied Petroleum Gas (LPG)** | Yes (2012–Apr 2022) | No | 0.6% of volume; 58.3% retail, 41.2% commercial; growing cooking/energy alternative. |
| **Bitumen** | Yes (Apr 2014–Dec 2021) | No | Road construction feedstock; pricing discontinued after INDENI stopped refining. |
| *(Avgas — Stat Bulletin only)* | No | No | 0.05% of volume (light piston aircraft); tracked in consumption stats, not uniform pump price sheets. |

2023 Sectoral Consumption<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/09_sector_consumption_2023.png" width="100%" height="100%" ></a>

---

### Q2. How does the price change throughout the year (yearly & seasonal trend)?
Using classical **2×12 centred moving-average multiplicative decomposition** over the 2022–2026 monthly-review era (`Seasonal Index > 1.00` = historically above trend):

| Calendar Month | Petrol SI | Petrol Avg (K/L) | Diesel SI | Diesel Avg (K/L) | Kerosene SI | Jet A-1 SI | Seasonal Pattern |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Jan | 1.0107 | 28.04 | 1.0185 | 26.82 | 0.9714 | 0.9946 | Early-year elevated |
| **Feb** | **1.0552** | 28.82 | **1.0596** | 27.47 | 0.9872 | 1.0171 | **Peak Petrol & Diesel SI** |
| Mar | 1.0295 | 28.64 | 1.0181 | 27.07 | 0.9684 | 0.9473 | Elevated |
| Apr | 1.0201 | 29.47 | 1.0244 | 28.26 | 1.0614 | **1.0868** | **Peak Jet A-1 SI** (Apr 2026 spike) |
| **May** | 1.0254 | 29.32 | 1.0218 | 28.25 | **1.1091** | 1.0756 | **Peak Kerosene SI** |
| Jun | 0.9837 | 28.69 | 0.9642 | 27.17 | 1.0684 | 1.0333 | Transition downward |
| Jul | 0.9698 | 27.48 | 0.9393 | 26.09 | 0.9870 | **0.8787** | **Trough Jet A-1 SI** |
| **Aug** | **0.9454** | **27.10** | **0.9227** | **25.65** | 0.9734 | 0.9214 | **Trough Petrol & Diesel SI** |
| Sep | 0.9668 | 27.78 | 0.9536 | 26.39 | 0.9611 | 0.9965 | Soft Q3 pricing |
| Oct | 0.9880 | 29.49 | 1.0112 | 28.90 | **0.9523** | 1.0359 | Q4 rebound begins |
| Nov | 0.9883 | 29.80 | 1.0192 | 29.45 | 0.9654 | 0.9939 | FX & demand pressure |
| **Dec** | 1.0172 | **30.82** | 1.0475 | **30.99** | 0.9950 | 1.0190 | **Highest average pump price** |

**Key takeaway:** Prices exhibit a repeatable **mid-year dip (July–September)** and **Q1/late-Q4 crests (Feb, Apr–May, Dec)**. Note that the **2026 Middle East oil shock (Apr–May 2026)** amplified Q2 seasonal indices for Diesel, Kerosene, and Jet A-1.

Seasonal Indices<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/03_seasonal_indices_monthly_pattern.png" width="100%" height="100%" ></a>

---

### Q3. What patterns do you notice over the 4 years (and full 5-year / 15-year eras)?
The single largest pattern in the entire dataset is the **January 2022 structural regime break** — the shift from infrequent, state-subsidised administrative pricing (2012–2021) to unsubsidised **monthly cost-plus import parity reviews** (2022–2026):

| Metric | Pre-Reform (2012–2021, 10 yrs) | Monthly Era (2022–2026, 5 yrs) | Change |
| :--- | :---: | :---: | :--- |
| **Petrol Mean / Revisions** | K12.56 / 16 revs (1.6/yr) | **K28.79 / 44 revs (8.8/yr)** | +129% price, **5.5× revision freq** |
| **Diesel Mean / Revisions** | K11.18 / 16 revs (1.6/yr) | **K27.71 / 46 revs (9.2/yr)** | +148% price, **5.8× revision freq** |
| **Kerosene Mean / Revisions** | K9.01 / 14 revs (1.4/yr) | **K23.71 / 39 revs (7.8/yr)** | +163% price, **5.6× revision freq** |
| **Annualized Volatility (Petrol / Diesel / Kero)** | 20.5% / 22.1% / 24.3% | **25.8% / 30.7% / 38.9%** | Sharp jump across every product |

**Year-by-year trajectory (2022–2026):**
- **2022 (Liberalization & Ukraine Shock):** Petrol averaged K23.58 (11 revs), Diesel K24.59 (9 revs); Diesel overtook Petrol for the first time since 2012.
- **2023 (FX Pressure & INDENI Shift):** Petrol averaged K27.48 (+16.5%), Diesel K26.64 (+8.3%); Kerosene was held flat Sep 2023–Apr 2024 at K20.44.
- **2024 (El Niño Drought Peak):** Petrol peaked at **K35.56/L** (May–Jun 2024), averaging K32.93/L; Diesel averaged K30.10/L with low CV (4.06%).
- **2025 (TAZAMA Open Access Relief):** Kwacha appreciation (K27.06 → K24.03/US$ in June 2025) and TAZAMA Open Access pipeline launch (Apr 2025) pushed Diesel down to **K23.13/L** in Jul–Aug 2025 and Petrol to K28.00/L.
- **2026 (Extreme Policy & Geopolitical Shock):** Middle East conflict spiked Diesel to $200.19/bbl in May 2026. The Government suspended **Excise Duty & zero-rated VAT (Apr–Sep/Nov 2026)**, holding Petrol near K27.15/L while Diesel surged +28.09% in April alone. On **1 Dec 2026**, **16% VAT returned**, driving Diesel to an all-time record **K38.18/L** and Petrol to K34.63/L.

15-Year Retail PricesSeasonal Indices<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/01_retail_prices_15yr_2012_2026.png" width="100%" height="100%" ></a>

Monthly Era 2022-2026<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/02_monthly_era_2022_2026.png" width="100%" height="100%" ></a>


---

### Q4. How should government departments plan and set prices ahead (3, 4, or 6 months vs. monthly)?
We ran an exact **2022–2026 historical backtest** simulating what fixed rolling windows (3-month, 4-month, 6-month) and deadband triggers (±5%, ±7.5%) would have required in working capital using ERB's 2023 daily consumption volumes (`Diesel: 3.61M L/day`, `Petrol: 1.63M L/day`):

| Pricing Rule | Diesel Revs/Yr | Diesel MoM Vol | Diesel Max Jump | Diesel Peak Deficit | Petrol Peak Deficit | **Combined Peak Buffer** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Actual Monthly (Current)** | 9.2 | 8.85% | 28.09% | **K0M** | **K0M** | **K0M** |
| **Deadband ±5.0% Trigger** | 6.6 | 8.69% | 28.09% | K−644.0M | K−660.6M | **K−1.30B** |
| **Deadband ±7.5% Trigger** | **4.0** | 8.76% | 30.12% | **K−462.7M** | **K−507.2M** | **K−0.97B** |
| **3-Month (Quarterly) Rolling** | 3.8 | 7.73% | **31.59%** | K−4,995.1M | K−2,041.3M | **K−7.04B** |
| **4-Month (Tri-Annual) Rolling** | 2.8 | 6.44% | 27.27% | K−5,732.6M | K−2,720.1M | **K−8.45B** |
| **6-Month (Semi-Annual) Rolling** | 1.8 | 4.04% | 16.88% | K−7,378.2M | K−3,885.1M | **K−11.26B** |

> [!WARNING]
> **Why unhedged 3-, 4-, or 6-month fixed prices backfire in Zambia:**
> - **Fiscal risk (Ministry of Finance):** Locking prices for 3–6 months during FX depreciation or global oil shocks would create **K7.0B–K11.3B** in arrears/subsidy liabilities — directly jeopardising IMF ECF debt-sustainability targets and recreating the pre-2022 subsidy crisis.
> - **Cliff-edge paradox:** Under the 3-month rolling average, Diesel's worst single jump actually **worsens** from `28.09%` to **`31.59%`** because deferred monthly shocks compress into a single sudden correction.
> - **Supply/logistics risk (Energy & Transport):** OMCs import fuel in USD on short cargo cycles; uncompensated local-currency price freezes trigger hoarding, cross-border smuggling, and forecourt stock-outs.

**Recommended Alternative — Dual-Track Hybrid Framework:**
1. **Widen ERB's trigger band from ±2.5% to ±5.0%–±7.5%** backed by a **ring-fenced K1.0B–K1.5B Fuel Price Stabilisation Reserve** (funded during windfall oil dips rather than Treasury debt). Cuts revisions by **~55%** with tiny tracking error (`K0.22–K0.62/L`).
2. **Publish a Quarterly Indicative Guidance Band** (low/base/high) jointly by Finance, Energy & ERB, so transport fleets, miners, and farmers can budget ahead without legally locking the pump price.
3. **Rule-based automatic fiscal circuit-breaker:** Pre-legislate temporary Excise Duty caps (instead of ad-hoc emergency VAT waivers) when international benchmarks exceed threshold bands.
4. **Structural cost reduction:** Scale TAZAMA Open Access pipeline throughput (beyond 3.6M L/day) and expand Strategic Fuel Reserves to **≥30–45 days cover**.

Policy Simulation<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/07_policy_simulation_diesel.png" width="100%" height="100%" ></a>

---

### Q5. What is the average price (and complete statistical summary) for each product?

**Table A — Monthly Review Era (Jan 2022 – Dec 2026, n = 60; Jet A-1 n = 51)**

| Product | Mean (K/L) | Median | SD | CV % | Min | Max | IQR | CAGR % | Revs | Up/Dn/Fl | OLS Slope/yr | R² | Mann-Kendall p |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Petrol** | **28.79** | 28.74 | 4.06 | 14.09% | 19.84 | 35.56 | 5.91 | 10.54% | 44 | 26/18/15 | +K1.37 | 0.243 | 0.00024 (Sig ↑) |
| **Diesel** | **27.71** | 27.38 | 3.79 | 13.68% | 18.93 | **38.18** | 4.87 | 13.88% | 46 | 24/22/13 | +K1.16 | 0.199 | 0.00056 (Sig ↑) |
| **Kerosene** | **23.71** | 22.29 | 4.99 | **21.06%** | 15.39 | 35.05 | 7.08 | 17.45% | 39 | 19/20/20 | +K2.70 | 0.617 | <0.0001 (Sig ↑) |
| **Jet A-1** | **28.21** | 28.71 | 4.38 | 15.52% | 20.35 | 37.98 | 6.40 | 14.70% | 37 | 20/17/13 | +K1.85 | 0.273 | 0.00045 (Sig ↑) |
| **LSG** | **27.73** | 27.38 | 3.76 | 13.56% | 18.93 | 38.18 | 4.87 | 12.75% | 46 | 24/22/13 | +K1.14 | 0.196 | 0.00056 (Sig ↑) |

**Table B — Full 15-Year Series (Jan 2012 – Dec 2026) & 4-Year Reference Windows**

| Product | Full 2012–2026 Mean | Full Min–Max | Full CAGR % | 4-Yr 2022–2025 Mean (SD) | Latest 4-Yr 2023–2026 Mean (SD) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Petrol** | K17.97 | K7.60 – K35.56 | 10.18% (+324%) | K28.87 (K4.29) | K30.09 (K3.29) |
| **Diesel** | K16.69 | K6.59 – K38.18 | 11.46% (+404%) | K27.21 (K3.42) | K28.49 (K3.59) |
| **Kerosene** | K13.91 | K4.69 – K35.05 | 13.47% (+559%) | K22.42 (K4.18) | K25.15 (K4.43) |
| **Jet A-1** | K28.21 (n=51) | K20.35 – K37.98 | 14.70% (+77%) | K27.36 (K3.74) | K28.61 (K4.20) |
| **LSG** | K20.01 (n=145) | K9.89 – K38.18 | 11.17% (+256%) | — | — |

---

### Q6. Are there correlations between different product prices?
Because raw price **levels** share a common long-run inflation/FX trend (inflating 15-year level correlations to `0.957–0.980`), rigorous analysis must also examine **month-on-month % returns** (true short-term co-movement):

| Pair (2022–2026 Monthly Era) | Pearson Levels `r` | Pearson Returns `r` | Spearman Returns `ρ` | Interpretation |
| :--- | :---: | :---: | :---: | :--- |
| **Diesel ↔ Jet A-1** | 0.870 | **0.859** | **0.897** | **Strongest link** — both are middle distillates |
| **Kerosene ↔ Jet A-1** | 0.854 | **0.859** | **0.891** | Virtually identical refinery cut & Platts marker |
| **Diesel ↔ Kerosene** | 0.753 | 0.688 | 0.760 | Strong shared global distillate cycle |
| **Petrol ↔ Diesel** | 0.732 | 0.765 | 0.819 | Strong, but slightly weaker in 2026 due to tax policy hold |
| **Petrol ↔ Jet A-1** | 0.641 | 0.572 | 0.842 | Rank co-movement strong; magnitude diverges during shocks |
| **Petrol ↔ Kerosene** | 0.656 | 0.563 | 0.739 | Weakest linear return link (different tax treatments) |

Correlation Heatmaps<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/04_correlation_heatmap_returns.png" width="100%" height="100%" ></a>
---

### Q7. What factors affect petroleum prices, and how to mitigate them?
Verified from ERB 2026 Pump Price Build-Up PDFs and Press Releases:
1. **International refined product prices (Platts benchmarks):** Dominant driver (~65–80% of landed wholesale cost). Middle East conflict drove Diesel from `$84.74/bbl` to `$200.19/bbl` in Apr–May 2026.
2. **ZMW/USD Exchange Rate:** Because Zambia imports 100% of refined products in USD, every **3% Kwacha depreciation** offsets ~3% of international oil relief (explicitly demonstrated in **Dec 2026**, when the Kwacha fell `K20.55 → K21.22/US$`).
3. **Domestic Tax Policy (VAT & Excise Duty):** In Jan/Mar 2026, Excise Duty (`K2.34/L` Petrol, `K0.75/L` Diesel) + 16% VAT (`K3.21–K4.13/L`) accounted for **17%–22%** of the pump price. Suspending both Apr–Sep 2026 insulated consumers; reinstating 16% VAT on **1 Dec 2026** instantly lifted pump prices.
4. **Logistics & BPS / TAZAMA Premiums:** Landlocked import parity costs (transport, Ndola Fuel Terminal `K0.06/L`, marking `K0.20/L`, ERB `0.7%`, Strategic Reserves Fund `K0.15/L`). Upgrading **TAZAMA Open Access** (Apr 2025) cut Diesel import premiums significantly.
5. **Regulated OMC & Dealer Margins:** Increased in 2026 from `K2.25 + K1.63 = K3.88/L` (Jan–Mar) to `K2.68 + K2.03 = K4.71/L` (Jun–Oct).

2026 Pump Price Build-Up<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/05_price_buildup_2026_stacked.png" width="100%" height="100%" ></a>
---

### Q8. How do Zambia's prices compare with those of other Southern African (SADC) countries?
Based on **GlobalPetrolPrices.com** and **ERB Zambia** (December 2026, USD/Litre):

| Country | Market Structure | Petrol (USD/L) | Diesel (USD/L) | Position vs Zambia |
| :--- | :--- | :---: | :---: | :--- |
| Angola | Oil exporter (subsidised) | $0.33 | $0.46 | Much lower (producer subsidy) |
| Botswana | Landlocked (SACU) | $1.37 | $1.64 | Lower |
| Tanzania | Coastal transit hub | $1.37 | $1.41 | Lower (no overland haul) |
| Mozambique | Coastal transit hub | $1.47 | $1.82 | Lower Petrol / higher Diesel |
| Namibia | Coastal (SACU) | $1.48 | $1.68 | Slightly lower |
| South Africa | Coastal / refining hub | $1.49 | $1.88 | Lower Petrol / higher Diesel |
| **Zambia** | **Landlocked (ERB Cost-Plus)** | **$1.55** | **$1.70** | **Mid-pack benchmark** |
| Zimbabwe | Landlocked (heavy taxes) | $2.02 | $2.03 | Substantially higher |
| Malawi | Landlocked (FX shortages) | $3.30 | $3.38 | More than **2× Zambia** |

**Key takeaway:** Zambia is **remarkably competitive for a landlocked economy** — lower Diesel than coastal South Africa (`$1.88`) and Mozambique (`$1.82`), far below Zimbabwe and Malawi, and close to SACU peers.

SADC Regional Comparison<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/06_sadc_regional_comparison_dec2026.png" width="100%" height="100%" ></a>
---

### Q9. Which businesses are most affected, how, and how can they mitigate?
Grounded directly in ERB 2023 sectoral consumption (`statBullet2023.pdf`, Table 9):
- **Mining & Quarrying (32.8% of Diesel, 92.7% of HFO):** Heavy haulage and standby generation during hydro shortfalls. *Mitigation:* USD revenue natural hedge, TAZAMA bulk contracts, hybrid solar-thermal power, fleet telematics.
- **Road Freight & Logistics (commercial Diesel):** Fuel represents ~30–45% of operating cost; fixed haulage contracts compress margins. *Mitigation:* Fuel Adjustment Factor (FAF) contract indexation, route optimisation, rail shift.
- **Agriculture & Agro-Processing:** Planting/harvest diesel exposure transmits directly into mealie-meal inflation. *Mitigation:* Bulk pre-buying ahead of Q4/Q1 peaks, solar irrigation, minimum-tillage farming.
- **Public Transit, SMEs & Households (95.9% of Petrol, 91.9% of Kerosene):** Fare-setting lag and margin squeeze. *Mitigation:* Transparent fare bands, LPG/solar adoption for heating & backup.
- **Aviation & Tourism (100% of Jet A-1):** Apr–May 2026 Jet A-1 surge (`+55%`) directly raises route operating costs. *Mitigation:* Dynamic fuel surcharges and regional tankering optimisation.

---

### Q10. Overall short- and long-term impact of monthly reviews on Zambia's economy

| Time Horizon | Adverse Pressures | Positive Structural Gains |
| :--- | :--- | :--- |
| **Short Term (0–12 mos)** | Immediate transport & food cost pass-through; **BoZ kept policy rate at 10.75% in late 2026** despite headline inflation dropping into the 6–8% target band (~6.4% late 2026) due to late-year fuel/VAT risks; SME budgeting friction. | **Eliminated chronic fuel queues & rationing**; removed opaque quasi-fiscal arrears; immediate downward pass-through when oil falls or Kwacha rallies (e.g., Jul 2025 `-10.7%` Petrol / `-7.9%` Diesel drop). |
| **Long Term (2–5+ yrs)** | Persistent vulnerability to global oil shocks & Kwacha volatility without FX/commodity hedging or strategic reserves. | **Fiscal credibility & IMF ECF stability**; rapid OMC competition (**51+ operators, 568+ retail sites as of Dec 2023**); strong incentive for **TAZAMA Open Access pipeline expansion**, rail revitalization, and solar/EV transition. |

# Zambia ERB Petroleum Pump Price Forecast — 2027
**Methodology:** Multi-model time-series forecasting trained on the unsubsidised Monthly Review Era (`Jan 2022 – Dec 2026`, n = 60 months; Jet A-1 n = 51 months). Every model was **blindly backtested on all 12 months of 2026** (trained on 2022–2025) before generating 2027 forecasts.

---

## Step 1 & 2: Pattern Diagnostics & Model Validation (2026 Out-of-Sample Backtest)

Five candidate models were trained and compared using **RMSE** (Root Mean Square Error, ZMW/L), **MAE**, **MAPE %**, and **sMAPE %**:
1. **Naive Random Walk** (benchmark — Dec 2026 held flat)
2. **Damped Holt Linear Trend** ($\phi = 0.85$, grid-searched $\alpha, \beta$)
3. **Holt-Winters Additive** (level + trend + 12-month seasonality, grid-searched $\alpha, \beta, \gamma$)
4. **Seasonal OLS** (linear trend × multiplicative monthly seasonal indices)
5. **Log-Linear AR(1)** (exponential trend + mean-reverting autoregressive residuals)

| Product | Naive RMSE | Damped Holt RMSE | Holt-Winters RMSE | Seasonal OLS RMSE | Log-Linear AR(1) RMSE | Best Performing Model (2026) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Petrol** | K3.29 | **K3.18** | K4.29 | K7.79 | K7.61 | Damped Holt *(Excise/VAT cushion dampened surge)* |
| **Diesel** | K5.24 | K5.38 | K7.71 | K4.23 | **K3.88** | Log-Linear AR(1) |
| **Kerosene** | K6.16 | K6.37 | K6.73 | K3.83 | **K3.82** | Log-Linear AR(1) / Seasonal OLS |
| **Jet A-1** | K6.75 | K7.06 | K6.82 | K5.58 | **K4.48** | Log-Linear AR(1) |

> [!NOTE]
> **Why inverse-RMSE ensemble weighting works best:** No single model dominates every product across policy regime shifts (e.g., Petrol's 2026 tax hold favoured Damped Holt, whereas uncushioned middle distillates favoured mean-reverting AR(1) & Seasonal OLS). Weighting the four statistical models inversely by their 2026 backtest RMSE reduces single-model specification risk.

---

## Step 3: 2027 Ensemble Forecast Summary (ZMW / Litre)

| Product | Dec 2026 Actual | **2027 Ensemble Avg** | **Dec 2027 Forecast** | Favorable Avg (−11%) | Adverse Avg (+16%) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Petrol** | K34.63 | **K34.08** | **K35.44** | K31.10 | K38.87 |
| **Diesel** | K38.18 | **K34.35** | **K36.03** | K31.36 | K39.17 |
| **Kerosene** | K33.94 | **K33.14** | **K34.95** | K30.23 | K37.81 |
| **Jet A-1** | K36.64 | **K35.55** | **K36.73** | K32.45 | K40.53 |

### Monthly 2027 Baseline Schedule — Diesel & Petrol (ZMW / Litre)

| Month | Petrol Ensemble | Petrol 80% PI | Diesel Ensemble | Diesel 80% PI | Diesel Favorable | Diesel Adverse |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **2027-01** | 33.35 | 31.14 – 35.56 | 34.24 | 31.72 – 36.76 | 33.61 | 35.61 |
| **2027-02** | 33.31 | 30.19 – 36.44 | 33.83 | 30.26 – 37.39 | 32.59 | 36.53 |
| **2027-03** | 33.23 | 29.41 – 37.06 | 33.55 | 29.19 – 37.92 | 31.71 | 37.58 |
| **2027-04** | 34.01 | 29.60 – 38.43 | 34.41 | 29.37 – 39.45 | 31.89 | 39.92 |
| **2027-05** | 34.07 | 29.14 – 39.01 | 34.44 | 28.80 – 40.07 | 31.28 | 39.95 |
| **2027-06** | 34.06 | 28.65 – 39.47 | 34.02 | 27.85 – 40.20 | 30.28 | 39.47 |
| **2027-07** | 33.91 | 28.06 – 39.75 | 33.92 | 27.25 – 40.59 | 30.19 | 39.35 |
| **2027-08** | 33.85 | 27.60 – 40.09 | 33.67 | 26.55 – 40.80 | 29.97 | 39.06 |
| **2027-09** | 34.04 | 27.41 – 40.66 | 33.79 | 26.23 – 41.35 | 30.08 | 39.20 |
| **2027-10** | 34.82 | 27.83 – 41.80 | 34.99 | 27.03 – 42.96 | 31.15 | 40.59 |
| **2027-11** | 34.90 | 27.57 – 42.22 | 35.35 | 26.99 – 43.70 | 31.46 | 41.00 |
| **2027-12** | 35.44 | 27.79 – 43.09 | 36.03 | 27.30 – 44.76 | 32.07 | 41.79 |

*(Complete tables for all 4 products including 95% intervals are available in `analysis_output/analysis_results.json` and exportable to CSV directly from the Interactive Web App!)*

---

## Step 4: Forecast Visualisation

2027 Ensemble Forecast Chart<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/08_forecast_2027_ensemble_fan.png" width="100%" height="100%" ></a>

---

## Step 5: Key Planning Takeaways, Risks & Caveats

1. **Moderation then seasonal lift:** After December 2026's tax-driven peak (`K38.18` Diesel, `K34.63` Petrol), the ensemble expects partial **mean reversion in Q1–Q3 2027** (assuming Middle East supply shocks ease and no further tax hikes), followed by a **Q4 2027 seasonal climb** toward `K35.44–K36.73/L`.
2. **Macro sensitivity rules everything:** Because these are univariate time-series projections, **external shocks dominate short-term variance**. A ±15% simultaneous shift in ZMW/USD and Platts crude instantly moves prices toward the **Adverse (`K39–K41/L`)** or ** Favourable (`K30–K32/L`)** bands. Use the live **Stress-Test Slider** inside the Interactive Web App (`web_app/index.html`) to model custom 2027 shock scenarios.
3. **Budgeting benchmark:** For corporate fleets, mines, and government budgets, **plan 2027 fuel lines at K34–K36/L base**, with a **K39–K41/L contingency stress envelope** for Diesel and Jet A-1.
4. **Structural upside buffer:** Sustained **TAZAMA Open Access pipeline** efficiency and lower global crude benchmarks remain the strongest downward price anchors for 2027.


<h2> <i>Data</i> </h2>	
❖ Non-preprocessed dataset sourced from:
<ul>
</li>[ERB Statistics](https://www.erb.org.zm/statistics/)</li>
<li>[ERB Petroluem Data](https://www.erb.org.zm/petroleum/)</li>
</ul>

<h2> <i>Work Flow</i> </h2>	
STEPS 1
<ul><li>First, examine the data structure</li></ul>
STEP 2
<ul><li>clean and restructure this data for proper analysis.</li></ul>
STEP 3
<ul><li>Create Important Charts and Comprehensive Analysis Tables.</li></ul>
STEP 4
<ul><li>Analyse Patterns</li></ul>
<ul><li>Build a Predictive Model</li></ul>
<ul><li>Generate the forecast using the trend and seasonal data.</li></ul>
STEP 5
<ul><li>Create Visualisations</li></ul>
<ul><li>A comprehensive summary document with the key insights from the visualisations and analysis tables</li></ul>


## **Developer**
[Jehoram Mwila](https://www.linkedin.com/in/jehorammwila/), Data and MLOps Engineer
