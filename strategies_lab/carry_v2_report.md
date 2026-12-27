# carry v2: bigger universe / narrower legs vs the current rule

Point-in-time universe, 906 USDT-M perpetuals. D=7. Rules and pass rule in strategies_lab/carry_v2.py (written 27.12.2026, before the run).

| N coins | legs | train return % | train Sharpe | train max DD % | test return % | test Sharpe | test max DD % |
|---|---|---|---|---|---|---|---|
| 50 | 1/3 | 55.4 | 1.33 | -19.2 | 32.5 | 1.58 | -9.9 |
| 50 | 1/5 | 40.8 | 0.81 | -23.6 | 42.4 | 1.24 | -24.6 |
| 80 | 1/3 | 52.7 | 1.49 | -12.7 | 32.8 | 1.97 | -8.4 |
| 80 | 1/5 | 42.5 | 0.96 | -16.9 | 22.2 | 0.89 | -20.2 |
| 120 | 1/3 | 51.2 | 1.68 | -9.4 | 21.5 | 1.59 | -5.6 |
| 120 | 1/5 | 43.7 | 1.1 | -13.8 | -5.5 | -0.14 | -17.9 |

Current rule = N50, legs 1/3. Picked on train: N120, legs 1/3. At 2x costs: {'days': 365, 'return_pct': 17.0, 'sharpe': 1.29, 'max_dd_pct': -6.0}

- test Sharpe > 0.5: YES
- test return > 0: YES
- positive at 2x costs: YES
- test Sharpe above the current rule (1.58): YES

**VERDICT: PASS -> v2 can replace the rule after the live check, with the user yes**
