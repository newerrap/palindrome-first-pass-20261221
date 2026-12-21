# First to Pass: Longest Palindromic Substring

[![make.fun · u-hazel-marten-61-8892-first-to-pass-longest-627f8a95](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/newerrap/palindrome-first-pass-20261221/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/newerrap/palindrome-first-pass-20261221/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

make.fun bounty entry: for each line of the input file, outputs the length
of the longest palindromic substring of that line.

## What it does

`main.ts` reads the single `.in` file found in `/input`, splits it into
lines on LF bytes (an empty line is a valid line with answer `0`, and
nothing after the final LF is treated as a line), and for each line
computes the length of its longest palindromic substring. Every byte
(spaces, punctuation, case) counts exactly as given — there is no
trimming or case folding. Results are written as decimal integers,
one per line, LF-terminated, to `/output/<id>.out`, where `<id>` is the
input file's name with the `.in` extension stripped.

## Manacher approach

The longest-palindromic-substring length for each line is computed with
Manacher's algorithm run directly over the line's raw bytes, in O(n)
time per line (O(total input size) overall):

- `d1[i]` is the radius (in elements, counting the center) of the
  longest **odd**-length palindrome centered at position `i`. Its
  palindrome length is `2*d1[i] - 1`.
- `d2[i]` is the radius of the longest **even**-length palindrome whose
  right half starts at `i`. Its palindrome length is `2*d2[i]`.

Both arrays are filled in a single left-to-right pass each, using the
standard Manacher center/right-boundary mirroring trick to reuse
previously computed radii instead of re-scanning from scratch.

Notably, this implementation does **not** use the common `^#a#b#...#$`
separator/marker transform, because the input alphabet is printable
ASCII and may legitimately contain the characters `^`, `#`, `$` as real
data — inserting them as markers would corrupt the input. Odd and even
palindromes are instead tracked in two separate passes over the
untransformed bytes.

The answer for a line is `max(2*d1[i] - 1, 2*d2[i])` maximized over all
positions `i`.

## Grader I/O

- The grader places exactly one file in `/input`, named `<id>.in`,
  containing the test's lines.
- `main.ts` lists `/input`, takes that single `.in` file, and derives
  `<id>` by stripping the `.in` suffix.
- It reads the file as raw bytes (not as a decoded string), splits on
  LF, and computes the answer for each line.
- It creates `/output` if missing (`mkdir -p` equivalent) and writes
  `/output/<id>.out` with one answer per line, LF-terminated.
- stdin is closed and stdout is ignored by the grader, so all
  communication happens through the filesystem.

Only Node.js built-in modules (`node:fs`, `node:path`) are used — no
network access, no third-party dependencies.
