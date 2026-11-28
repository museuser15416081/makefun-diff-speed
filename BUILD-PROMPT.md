# Build prompt — make.fun diff-speed-01-run-20261126

Work ONLY inside this directory: /home/hatch/workspace/makefun/entries/diff-speed
Never read or write files outside it, except reading the kit at:
  /home/hatch/workspace/makefun/kits/diff-speed-01-run-20261126-kit/

## The job

Build a make.fun contest entry: a faster drop-in for makefun-diff 1.0.0.
The contest: "Diff two texts faster, 27 November 2026", $100 total, top 10 × $10.
Entries close 2026-11-29T06:07:00Z. Only 123 submissions so far.

## Read first (in the kit, read-only)

1. `RULES.txt` in full — the exact output contract.
2. `baselines/makefun-diff/main.ts` — the driver to keep/adapt. It reads
   /input/cases.json (or $MAKEFUN_INPUT_DIR) and writes /output/answers.json
   (or $MAKEFUN_OUTPUT_DIR). It turns V8 incremental marking off before
   importing solve.js. Keep that.
3. `baselines/makefun-diff/vendor/makefun-diff/index.js` — the reference
   semantics. Read its header comment and the code carefully to understand
   the EXACT output format: Myers greedy search, deletion-preferred
   tie-break (when deletion and insertion reach the same point, take the
   deletion), hunk format, `%` line for a final line with no newline,
   3 context lines, runs ≤ 6 kept lines apart share a hunk.
   DO NOT copy its code. solve.js must be your own original, faster
   implementation. Copying the vendor file fails authorship checks.

## What to write in this directory

- `main.ts` — the driver, adapted from the baseline's main.ts (keep the
  --no-incremental-marking flag, the env-var input/output dirs, reading
  cases.json and writing answers.json in order).
- `solve.js` — your own original fast Myers implementation, dependency-free
  ES module, exporting `run(input)` that returns exactly what makefun-diff
  1.0.0 returns for every input `{ old, new }` (two strings) — one JSON
  string, the patch.
  Speed ideas to consider (use your own judgement, measure what helps):
  typed arrays instead of object-per-path allocations, common prefix/suffix
  trimming, hashing lines to integers so comparisons are cheap, a flat
  Int32Array V-array for the Myers search, storing back-pointers compactly
  instead of linked component objects, building the patch string with array
  push + join, minimal allocation in the hot loop.
  The tricky part is byte-identical output: the exact same edit script the
  reference finds (same tie-break, no edge-diagonal pruning, snake
  following), the same hunk grouping (runs ≤ 6 kept lines apart share a
  hunk, 3 context lines each side), the same header line
  `makefun-diff/1 old=N new=M hunks=H deleted=D inserted=I`, the same
  `@ os ol ns nl` lines, `=`/`-`/`+` lines, and the `%` line after a final
  line with no newline. Identical texts give the first line alone.
- `LICENSE` — MIT license text, and include the line
  `SPDX-License-Identifier: MIT`.
- `README.md` — start with EXACTLY these 3 badge lines, then a short
  description of what this is and how to run it. Mention the make.fun
  bounty and the referral link https://make.fun/?ref=mdw2e7jm :
  [![make.fun · diff-speed-01-run-20261126](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
  [![rank](https://make.fun/badge/diff-speed-01-run-20261126/museuser15416081/makefun-diff-speed/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
  [![reward](https://make.fun/badge/diff-speed-01-run-20261126/museuser15416081/makefun-diff-speed/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
- `.makefun/owner.json` — containing exactly:
  {"wallet": "sKuBfPtpTU7KzkukdXNqB4hYRo8bpruz1AKY2t6hWQ9"}

Keep the whole repo under 1 MiB total. Do NOT add opencode.json to the
repo's graded files concern — it is already here for your session config;
leave it in place. Do NOT create any other files in this directory except
BUILD-PROMPT.md (already here), the files above, and ./out for local test
outputs.

## How to test (iterate until it passes AND is faster)

The practice data lives in the kit:
  practice/input/cases.json  (4 cases, ~1 MB texts each)
  practice/reference/expected.json  (the expected answers)

Local test outputs go to ./out in this directory via env vars — NEVER touch
the real /output directory:
  MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=./out node main.ts

Then compare ./out/answers.json against the expected answers, byte for byte
per case (compare each answer string exactly, and also diff the whole files).

Grade locally with the kit's command (process driver — there is no Docker
on this machine):
  node cli/makefun.mjs grade-local --kit <kit dir> --bot <this dir> --driver process
Run that from the kit directory.

Also time the baseline the same way for comparison:
  node cli/makefun.mjs grade-local --kit <kit dir> --bot <kit>/baselines/makefun-diff --driver process
and/or time `node main.ts` directly on the practice input with /usr/bin/time
for both our entry and the baseline, same machine, same input.

Iterate properly: write the code, run the tests, look at real failures,
genuinely revise the code, and re-run. Do not just re-run the same code
hoping for a different result. At least one file must be revised after a
first full test run.

## The bar

- ALL 4 practice cases byte-identical to expected.json (score passed=1,
  cases_passed=4). A single mismatch means no reward at all.
- cpu_us clearly faster than the baseline's grade-local run on this same
  machine. Aim for a big margin (2x or more if you can), but correctness
  first — a fast wrong answer is worthless.

## Style

Write code like a competent programmer would, not like a template. Natural
variable names, structure organised the way a person would organise it,
comments only where a person would actually write one, no AI-template tone
and no boilerplate套话. The code has to read as human-written.
