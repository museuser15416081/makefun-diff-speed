[![make.fun · diff-speed-01-run-20261126](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![rank](https://make.fun/badge/diff-speed-01-run-20261126/museuser15416081/makefun-diff-speed/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![reward](https://make.fun/badge/diff-speed-01-run-20261126/museuser15416081/makefun-diff-speed/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)

# makefun-diff-speed

A faster drop-in for makefun-diff 1.0.0, entered in the make.fun
[diff-speed bounty](https://make.fun/bounty/diff-speed-01-run-20261126).
It returns exactly the reference patch for a pair of texts, while running the
Myers search on integer line ids in flat typed arrays instead of allocating a
path object per diagonal per edit distance.

The driver `main.ts` reads `cases.json` from `/input` (or
`$MAKEFUN_INPUT_DIR`), calls `run(input)` from `solve.js` for each case, and
writes the answers to `/output/answers.json` (or `$MAKEFUN_OUTPUT_DIR`).
Only Node 22.18 or later is needed, with no dependencies.

```sh
MAKEFUN_INPUT_DIR=path/to/input MAKEFUN_OUTPUT_DIR=path/to/output node main.ts
```

If you want to try the bounty yourself, start here:
https://make.fun/?ref=mdw2e7jm

## License

MIT. See `LICENSE`.
