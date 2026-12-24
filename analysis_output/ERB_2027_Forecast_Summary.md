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

![2027 Ensemble Forecast Fan Chart](<a href="" target="_blank"><img src="https://github.com/Jehjay/ERB-Data/blob/main/analysis_output/charts/08_forecast_2027_ensemble_fan.png" width="100%" height="100%" ></a>)

---

## Step 5: Key Planning Takeaways, Risks & Caveats

1. **Moderation then seasonal lift:** After December 2026's tax-driven peak (`K38.18` Diesel, `K34.63` Petrol), the ensemble expects partial **mean reversion in Q1–Q3 2027** (assuming Middle East supply shocks ease and no further tax hikes), followed by a **Q4 2027 seasonal climb** toward `K35.44–K36.73/L`.
2. **Macro sensitivity rules everything:** Because these are univariate time-series projections, **external shocks dominate short-term variance**. A ±15% simultaneous shift in ZMW/USD and Platts crude instantly moves prices toward the **Adverse (`K39–K41/L`)** or ** Favourable (`K30–K32/L`)** bands. Use the live **Stress-Test Slider** inside the Interactive Web App (`web_app/index.html`) to model custom 2027 shock scenarios.
3. **Budgeting benchmark:** For corporate fleets, mines, and government budgets, **plan 2027 fuel lines at K34–K36/L base**, with a **K39–K41/L contingency stress envelope** for Diesel and Jet A-1.
4. **Structural upside buffer:** Sustained **TAZAMA Open Access pipeline** efficiency and lower global crude benchmarks remain the strongest downward price anchors for 2027.
