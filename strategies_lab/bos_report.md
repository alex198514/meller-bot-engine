# Break of structure (4h) - backtest

Rules and the pass rule are in the header of strategies_lab/bos.py (pass rule written 07.12.2026, before the test).
Universe: 31 coins: BTC, ETH, SOL, XRP, NEAR, DOGE, BNB, 1000PEPE, UNI, SUI, WLD, ADA, LINK, AVAX, ARB, FIL, AAVE, BCH, LTC, INJ, XLM, DOT, SAND, TIA, HBAR, TRX, FET, APT, OP, 1000SHIB, CRV. Coins without the full 36 months are not in it (survivorship bias).

## Train (2023-12 .. 2025-11), BTC, choosing the parameter set

| set (k, N) | trades | win % | sum R | avg R | PF |
|---|---|---|---|---|---|
| 2, 2 | 72 | 48.6 | -6.7 | -0.093 | 0.83 |
| 3, 2 | 70 | 55.7 | 4.0 | 0.057 | 1.12 |
| 5, 2 | 50 | 54.0 | 1.7 | 0.034 | 1.07 |

Picked on train: k=3, N=2.

## Result with the picked set

| | trades | win % | sum R | avg R | PF |
|---|---|---|---|---|---|
| BTC train | 70 | 55.7 | 4.0 | 0.057 | 1.12 |
| BTC test | 24 | 41.7 | -5.5 | -0.23 | 0.63 |
| BTC test, 2x costs | 24 | 41.7 | -7.0 | -0.293 | 0.55 |
| all coins train | 1968 | 54.2 | 106.9 | 0.054 | 1.12 |
| all coins test | 943 | 47.2 | -89.1 | -0.094 | 0.83 |

BTC test by side: longs 12 trades, -4.9R; shorts 12 trades, -0.6R.
BTC buy & hold over the test year: -31.0%.

## Pass rule

- BTC test >= 30 trades: NO
- BTC test PF >= 1.2: NO
- BTC test positive at 2x costs: NO
- all coins test sum R > 0: NO

**VERDICT: FAIL -> not added to the bot**

## Test year by coin

| coin | trades | sum R | PF |
|---|---|---|---|
| SAND | 35 | 8.0 | 1.59 |
| INJ | 32 | 3.2 | 1.22 |
| ARB | 25 | 2.4 | 1.21 |
| DOT | 25 | 2.2 | 1.2 |
| ETH | 29 | 1.4 | 1.1 |
| SUI | 28 | 1.2 | 1.09 |
| ADA | 26 | 1.2 | 1.09 |
| XLM | 28 | 1.1 | 1.08 |
| FET | 30 | 1.1 | 1.08 |
| TIA | 33 | 0.2 | 1.01 |
| AVAX | 35 | -0.1 | 1.0 |
| BCH | 31 | -0.2 | 0.99 |
| HBAR | 33 | -0.3 | 0.98 |
| LTC | 32 | -1.5 | 0.91 |
| FIL | 31 | -1.8 | 0.89 |
| 1000SHIB | 29 | -2.1 | 0.86 |
| 1000PEPE | 30 | -2.8 | 0.83 |
| APT | 35 | -4.0 | 0.8 |
| OP | 35 | -4.0 | 0.8 |
| TRX | 34 | -4.4 | 0.77 |
| BNB | 29 | -4.8 | 0.72 |
| BTC | 24 | -5.5 | 0.63 |
| WLD | 30 | -6.6 | 0.64 |
| DOGE | 32 | -7.3 | 0.63 |
| CRV | 27 | -7.8 | 0.55 |
| LINK | 35 | -8.3 | 0.62 |
| UNI | 28 | -8.8 | 0.52 |
| AAVE | 30 | -8.8 | 0.55 |
| XRP | 32 | -9.7 | 0.54 |
| NEAR | 28 | -10.7 | 0.45 |
| SOL | 32 | -11.4 | 0.48 |
