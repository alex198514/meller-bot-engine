# Short-term cross-sectional reversal - backtest

Rules and the pass rule are in the header of strategies_lab/xs_reversal.py (written 27.12.2026, before the test).
Universe (30): BTC, ETH, SOL, XRP, DOGE, BNB, ADA, AVAX, LINK, LTC, DOT, TRX, BCH, ETC, NEAR, APT, ARB, OP, FIL, ATOM, SUI, INJ, WLD, 1000PEPE, 1000SHIB, AAVE, UNI, FET, LDO, HBAR. Train 2024-12..2025-11, test 2025-12..2026-11. Costs 0.08% per side, funding included.

## Train

| lookback = hold days | coins per side | return % | Sharpe | max DD % |
|---|---|---|---|---|
| 1 | 5 | -52.03 | -2.2 | -59.24 |
| 1 | 10 | -34.08 | -2.0 | -43.13 |
| 3 | 5 | 39.22 | 1.33 | -15.5 |
| 3 | 10 | 14.66 | 0.81 | -11.39 |
| 5 | 5 | -10.39 | -0.28 | -19.72 |
| 5 | 10 | -2.41 | -0.03 | -12.61 |

Picked on train: lookback/hold 3 days, 5 coins per side.

## Test year

Return -35.55%, Sharpe -1.89, max drawdown -43.61%, days 365.
Quarters (return %): -6.39, -24.26, -11.31, 2.5
At 2x costs: return -44.72%

## Pass rule

- return > 0: NO
- Sharpe > 1.0: NO
- >= 3 quarters positive: NO
- max drawdown better than -20%: NO
- positive at 2x costs: NO

**VERDICT: FAIL -> not added to the bot**
