# Bulk IBAN checksum validator

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![Rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/PlanarMods/makefun-fastest-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard)
[![Reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/PlanarMods/makefun-fastest-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

This Node.js 22 program checks one IBAN per line using only the standard library. It ignores ASCII spaces, treats ASCII letters case-insensitively, and validates the format, length and mod-97 checksum. The competition does not require a registry of country codes or country-specific lengths.

## Run locally

Use Node.js 22.18 or later. The input directory must contain one UTF-8 `.in` file with LF after every line, including the last. The output directory must already exist.

```sh
MAKEFUN_INPUT_DIR=./input MAKEFUN_OUTPUT_DIR=./output node main.ts
```

The default directories are `/input` and `/output`. For `sample.in`, the program writes `sample.out` with one answer per line, including `XX INVALID` for empty lines.

## Checksum

The scanner saves the first four symbols and processes the rest through a small table indexed by symbol and current remainder. A digit appends one decimal place, a letter appends two, and a space leaves the remainder unchanged. The two letters and two digits in the saved prefix expand to six decimal places. Since `10^6 mod 97 = 27`, the last step multiplies the body remainder by 27, adds the expanded prefix and checks for a remainder of 1.
