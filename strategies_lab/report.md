# strategies_lab report

Binance USDT-M futures, 1h candles, 33 symbols: BTC, ETH, SOL, XRP, NEAR, DOGE, BNB, SUI, 1000PEPE, UNI, WLD, ADA, LINK, AVAX, ARB, FIL, AAVE, BCH, LTC, INJ, XLM, DOT, SAND, HBAR, TIA, TRX, FET, APT, 1000SHIB, OP, CRV, ETC, ICP.
Universe: BTC, ETH, SOL + top 30 others by quote volume (Aug-Oct 2026) among coins with full 3-year history. Coins listed or renamed after Nov 2023 are missing (survivorship bias).
Train (parameters picked here): 2023-11-01..2025-10-31. Test (one run, no re-tuning): 2025-11-01..2026-10-31.
Costs: fee 0.06% round trip + slippage 0.05% per side, inside every R. Entry at signal close, stop first if stop and target hit in one candle.
Pick rule: highest train avg R among parameter sets with 200+ train trades. Pass: test 100+ trades and avg R > +0.10.

## failed_breakout  FAIL

Picked on train: {'K': 1, 'T': 3.0, 'H': 24} (from 36 sets). Your spec values: {'K': 3, 'T': 2.0, 'H': 24}.

| params | side | period | trades | win % | avg R | total R | max DD R |
|---|---|---|---|---|---|---|---|
| picked | both | train | 13950 | 31.3 | -0.119 | -1665.7 | -1793.5 |
| picked | both | test | 6025 | 32.4 | -0.128 | -772.4 | -897.1 |
| picked | long | train | 6582 | 30.8 | -0.141 | -925.1 | -1082.5 |
| picked | long | test | 2934 | 29.6 | -0.23 | -674.6 | -689.5 |
| picked | short | train | 7368 | 31.7 | -0.101 | -740.6 | -830.0 |
| picked | short | test | 3091 | 35.1 | -0.032 | -97.8 | -329.8 |
| spec | both | train | 19652 | 35.5 | -0.163 | -3211.4 | -3286.5 |
| spec | both | test | 8836 | 37.7 | -0.125 | -1104.3 | -1179.6 |
| spec | long | train | 9127 | 34.6 | -0.18 | -1639.1 | -1765.6 |
| spec | long | test | 4428 | 36.0 | -0.164 | -726.7 | -751.9 |
| spec | short | train | 10525 | 36.2 | -0.149 | -1572.3 | -1625.3 |
| spec | short | test | 4408 | 39.4 | -0.086 | -377.6 | -558.6 |

Test year by symbol (picked params): best ARB +21.8, DOGE +17.4, FIL +8.9; worst NEAR -44.6, XLM -64.1, TRX -112.1

## mean_reversion  FAIL

Picked on train: {'M': 2.5, 'L': 25, 'S': 1.5, 'H': 12} (from 54 sets). Your spec values: {'M': 2.5, 'L': 25, 'S': 1.0, 'H': 24}.

| params | side | period | trades | win % | avg R | total R | max DD R |
|---|---|---|---|---|---|---|---|
| picked | both | train | 7422 | 39.5 | -0.119 | -880.4 | -984.6 |
| picked | both | test | 4078 | 39.7 | -0.114 | -466.4 | -572.0 |
| picked | long | train | 3399 | 41.5 | -0.077 | -263.1 | -524.5 |
| picked | long | test | 1933 | 43.6 | -0.034 | -64.8 | -212.5 |
| picked | short | train | 4023 | 37.9 | -0.153 | -617.3 | -653.0 |
| picked | short | test | 2145 | 36.2 | -0.187 | -401.6 | -422.2 |
| spec | both | train | 8468 | 24.2 | -0.215 | -1817.6 | -1953.7 |
| spec | both | test | 4559 | 26.1 | -0.178 | -811.9 | -937.2 |
| spec | long | train | 3845 | 24.4 | -0.217 | -832.5 | -1125.9 |
| spec | long | test | 2135 | 29.1 | -0.115 | -245.1 | -344.8 |
| spec | short | train | 4623 | 24.1 | -0.213 | -985.1 | -1044.7 |
| spec | short | test | 2424 | 23.4 | -0.234 | -566.8 | -613.1 |

Test year by symbol (picked params): best FIL +24.1, 1000SHIB +17.0, ETC +6.8; worst SUI -33.8, BCH -36.8, TRX -47.7

## funding_extreme  FAIL

Picked on train: {'P': 2.5, 'W': 8, 'T': 3.0, 'H': 48} (from 72 sets). Your spec values: {'P': 5.0, 'W': 24, 'T': 2.0, 'H': 24}.

| params | side | period | trades | win % | avg R | total R | max DD R |
|---|---|---|---|---|---|---|---|
| picked | both | train | 2955 | 31.4 | -0.024 | -69.9 | -255.6 |
| picked | both | test | 1259 | 27.6 | -0.19 | -238.6 | -249.5 |
| picked | long | train | 2239 | 30.7 | -0.054 | -121.4 | -250.1 |
| picked | long | test | 1257 | 27.6 | -0.189 | -237.1 | -248.0 |
| picked | short | train | 716 | 33.5 | 0.072 | 51.5 | -105.6 |
| picked | short | test | 2 | 0.0 | -0.76 | -1.5 | -1.5 |
| spec | both | train | 6688 | 37.2 | -0.096 | -640.3 | -690.0 |
| spec | both | test | 3079 | 35.4 | -0.156 | -481.3 | -493.6 |
| spec | long | train | 5057 | 37.1 | -0.106 | -537.3 | -580.7 |
| spec | long | test | 2937 | 35.1 | -0.161 | -473.1 | -483.6 |
| spec | short | train | 1631 | 37.8 | -0.063 | -102.9 | -216.0 |
| spec | short | test | 142 | 41.5 | -0.058 | -8.2 | -26.4 |

Test year by symbol (picked params): best LTC +10.6, ETC +4.2, NEAR +4.2; worst 1000PEPE -26.0, OP -32.9, SAND -36.3

