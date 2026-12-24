# Extreme funding reversal (1h) - backtest

Rules and the pass rule are in the header of strategies_lab/funding_rev.py (pass rule written 24.12.2026, before the test).
Universe (30): BTC, ETH, SOL, XRP, DOGE, BNB, ADA, AVAX, LINK, LTC, DOT, TRX, BCH, ETC, NEAR, APT, ARB, OP, FIL, ATOM, SUI, INJ, WLD, 1000PEPE, 1000SHIB, AAVE, UNI, FET, LDO, HBAR. Train 2024-12..2025-11, test 2025-12..2026-11. Costs 0.08% per side.

## Train, all 16 parameter sets

| funding thr | stop ATR | target R | max hours | trades | win % | sum R | avg R | PF |
|---|---|---|---|---|---|---|---|---|
| 0.03% | 2 | 1 | 24 | 636 | 51.9 | -12.2 | -0.019 | 0.96 |
| 0.03% | 2 | 1 | 72 | 572 | 53.7 | 12.1 | 0.021 | 1.04 |
| 0.03% | 2 | 2 | 24 | 585 | 41.0 | -69.7 | -0.119 | 0.78 |
| 0.03% | 2 | 2 | 72 | 474 | 37.3 | -32.6 | -0.069 | 0.89 |
| 0.03% | 3 | 1 | 24 | 553 | 52.8 | -5.8 | -0.01 | 0.97 |
| 0.03% | 3 | 1 | 72 | 445 | 52.1 | -8.9 | -0.02 | 0.95 |
| 0.03% | 3 | 2 | 24 | 534 | 47.8 | -20.5 | -0.038 | 0.9 |
| 0.03% | 3 | 2 | 72 | 400 | 42.2 | -3.3 | -0.008 | 0.98 |
| 0.05% | 2 | 1 | 24 | 194 | 58.2 | 16.4 | 0.085 | 1.22 |
| 0.05% | 2 | 1 | 72 | 170 | 60.0 | 24.2 | 0.143 | 1.35 |
| 0.05% | 2 | 2 | 24 | 183 | 47.0 | -2.4 | -0.013 | 0.97 |
| 0.05% | 2 | 2 | 72 | 152 | 42.1 | 1.5 | 0.01 | 1.02 |
| 0.05% | 3 | 1 | 24 | 175 | 50.3 | -7.9 | -0.045 | 0.87 |
| 0.05% | 3 | 1 | 72 | 141 | 51.1 | -6.0 | -0.042 | 0.91 |
| 0.05% | 3 | 2 | 24 | 171 | 46.8 | -5.5 | -0.032 | 0.91 |
| 0.05% | 3 | 2 | 72 | 133 | 44.4 | 1.2 | 0.009 | 1.02 |

Picked on train: funding >= 0.05%, stop 2 ATR, target 1R, max 72 hours.

## Test year with the picked set

| | trades | win % | sum R | avg R | PF |
|---|---|---|---|---|---|
| all | 201 | 47.8 | -23.6 | -0.117 | 0.79 |
| long | 199 | 47.7 | -23.6 | -0.118 | 0.78 |
| short | 2 | 50.0 | -0.0 | -0.019 | 0.96 |

Quarters (avg R): -0.286, 0.08, -0.465, -0.045
Without 3 best coins (1000PEPEUSDT, APTUSDT, NEARUSDT): sum R -28.7
At 2x costs: sum R -38.2

## Pass rule

- trades >= 100: YES
- avg R > +0.10: NO
- every quarter > 0: NO
- positive without 3 best coins: NO
- positive at 2x costs: NO

**VERDICT: FAIL -> not added to the bot**

## Test year by coin (sum R)

- BTC: 0
- ETH: 0
- SOL: -2.2
- XRP: 0
- DOGE: 0
- BNB: 0
- ADA: 0
- AVAX: 0
- LINK: 0
- LTC: 0
- DOT: -2.2
- TRX: -6.9
- BCH: -2.5
- ETC: 0
- NEAR: 0.9
- APT: 1.2
- ARB: 0
- OP: -4.4
- FIL: -3.2
- ATOM: -0.9
- SUI: 0
- INJ: -1.0
- WLD: -5.1
- 1000PEPE: 2.9
- 1000SHIB: 0
- AAVE: 0
- UNI: 0
- FET: -0.3
- LDO: 0
- HBAR: 0
