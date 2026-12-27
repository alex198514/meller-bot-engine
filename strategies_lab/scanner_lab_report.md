# Scanner lab: 4 ideas to improve the live scanner

Rules, settings and the pass rule are in the header of strategies_lab/scanner_lab.py (written 27.12.2026, before the run).
126 coins with data, train 2024-12..2025-11, test 2025-12..2026-11, fee 0.06% RT + slippage 0.05% per side.

## Baseline (live rules, all signals)

Train: {'n': 43775, 'win': 43.7, 'avg_r': -0.013, 'total_r': -566.7}
Test: {'n': 40781, 'win': 41.5, 'avg_r': -0.081, 'total_r': -3317.3}, quarters [-140.5, -1279.0, -1462.8, -435.0]

## H1 flow confirmation (taker share q, volume x)

| setting | train signals | train win % | train avg R |
|---|---|---|---|
| (0.5, 1.5) | 33712 | 43.9 | -0.0 |
| (0.5, 2.0) | 21572 | 43.5 | -0.009 |
| (0.5, 3.0) | 7531 | 42.1 | -0.047 |
| (0.53, 1.5) | 23800 | 44.4 | 0.02 |
| (0.53, 2.0) | 14638 | 44.2 | 0.013 |
| (0.53, 3.0) | 4763 | 43.8 | -0.008 |
| (0.56, 1.5) | 13674 | 44.5 | 0.024 |
| (0.56, 2.0) | 8003 | 44.8 | 0.03 |
| (0.56, 3.0) | 2372 | 43.5 | -0.008 |
| (0.6, 1.5) | 5285 | 43.7 | 0.018 |
| (0.6, 2.0) | 2904 | 44.0 | 0.015 |
| (0.6, 3.0) | 776 | 41.5 | -0.059 |

Picked on train: (0.56, 2.0)
Test year: {'n': 9435, 'win': 42.0, 'avg_r': -0.08, 'total_r': -758.0}
Quarters total R: [-65.5, -179.6, -586.6, 73.7]
Without top-3 (TIAUSDT, BIGTIMEUSDT, WLDUSDT): {'n': 9194, 'win': 41.7, 'avg_r': -0.089, 'total_r': -818.4}

- avg R > +0.10: NO
- every test quarter > 0: NO
- > 0 without top-3 coins: NO
- 100+ signals: YES

**H1: FAIL**

## H2 exit rule

| setting | train signals | train win % | train avg R |
|---|---|---|---|
| live | 43775 | 43.7 | -0.013 |
| X1 | 43775 | 51.1 | -0.028 |
| X2 | 43775 | 39.4 | -0.019 |
| X3 | 43775 | 51.1 | -0.018 |
| X4 | 43775 | 44.1 | -0.016 |
| X5 | 43775 | 43.2 | -0.001 |

Picked on train: X5
Test year: {'n': 40758, 'win': 41.0, 'avg_r': -0.083, 'total_r': -3378.7}
Quarters total R: [-341.3, -1190.8, -1473.7, -372.9]
Without top-3 (BIGTIMEUSDT, JTOUSDT, SUIUSDT): {'n': 39771, 'win': 40.8, 'avg_r': -0.087, 'total_r': -3471.4}

- avg R > +0.10: NO
- every test quarter > 0: NO
- > 0 without top-3 coins: NO
- 100+ signals: YES

**H2: FAIL**

## H3 time of day (UTC sessions)

| setting | train signals | train win % | train avg R |
|---|---|---|---|
| ('asia',) | 13200 | 47.2 | 0.067 |
| ('europe',) | 10719 | 39.2 | -0.133 |
| ('us',) | 22020 | 43.0 | -0.017 |
| ('late',) | 4440 | 42.5 | -0.017 |
| ('asia', 'europe') | 22445 | 43.9 | -0.018 |
| ('asia', 'us') | 33350 | 44.7 | 0.014 |
| ('asia', 'late') | 16940 | 46.1 | 0.048 |
| ('europe', 'us') | 30581 | 42.1 | -0.049 |
| ('europe', 'late') | 14936 | 40.2 | -0.1 |
| ('us', 'late') | 25418 | 43.0 | -0.019 |

Picked on train: ('asia',)
Test year: {'n': 12690, 'win': 40.8, 'avg_r': -0.095, 'total_r': -1205.3}
Quarters total R: [-184.9, -391.6, -592.8, -36.0]
Without top-3 (JUPUSDT, PEOPLEUSDT, UMAUSDT): {'n': 12408, 'win': 40.6, 'avg_r': -0.101, 'total_r': -1248.3}

- avg R > +0.10: NO
- every test quarter > 0: NO
- > 0 without top-3 coins: NO
- 100+ signals: YES

**H3: FAIL**

## H4 calendar (hours from FOMC, minutes from funding)

| setting | train signals | train win % | train avg R |
|---|---|---|---|
| (0, 0) | 43775 | 43.7 | -0.013 |
| (0, 30) | 36781 | 43.2 | -0.019 |
| (0, 60) | 36781 | 43.2 | -0.019 |
| (6, 0) | 43410 | 43.7 | -0.014 |
| (6, 30) | 36536 | 43.2 | -0.019 |
| (6, 60) | 36536 | 43.2 | -0.019 |
| (24, 0) | 41870 | 43.4 | -0.022 |
| (24, 30) | 35257 | 42.9 | -0.026 |
| (24, 60) | 35257 | 42.9 | -0.026 |

Picked on train: (0, 0)
Test year: {'n': 40781, 'win': 41.5, 'avg_r': -0.081, 'total_r': -3317.3}
Quarters total R: [-140.5, -1279.0, -1462.8, -435.0]
Without top-3 (JTOUSDT, BIGTIMEUSDT, SUIUSDT): {'n': 39794, 'win': 41.3, 'avg_r': -0.085, 'total_r': -3390.0}

- avg R > +0.10: NO
- every test quarter > 0: NO
- > 0 without top-3 coins: NO
- 100+ signals: YES

**H4: FAIL**

## H5 all train winners combined

Train: {'n': 2273, 'win': 52.7, 'avg_r': 0.273, 'total_r': 620.6}
Test: {'n': 2803, 'win': 41.3, 'avg_r': -0.087, 'total_r': -242.8}, quarters [26.8, -84.1, -245.8, 60.2]
Without top-3: {'n': 2730, 'win': 40.8, 'avg_r': -0.103, 'total_r': -281.0}

- avg R > +0.10: NO
- every test quarter > 0: NO
- > 0 without top-3 coins: NO
- 100+ signals: YES

**H5: FAIL**

## Verdict

No idea passed. Nothing is added to the bot.
