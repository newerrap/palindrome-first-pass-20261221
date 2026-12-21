// make.fun bounty: First to Pass: Longest Palindromic Substring
//
// For each input line, compute the length of the longest palindromic
// substring using Manacher's algorithm run directly over the line's
// raw bytes (no separator/marker transform), in O(n) time per line.
//
// Grader contract:
//   - /input/<id>.in is the only file in /input (its lines are the test).
//   - We must write /output/<id>.out with one decimal integer per line
//     (the answer for that input line), LF-terminated, in order.

import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";

const INPUT_DIR = "/input";
const OUTPUT_DIR = "/output";

/**
 * Split raw input bytes into lines on LF (0x0A), per the spec:
 *   - every line is LF-terminated, including the last one
 *   - an empty line (two consecutive LFs, or a leading LF) is a real
 *     line whose answer is 0
 *   - whatever comes after the final LF is not a line and must be
 *     dropped (the spec guarantees this trailing piece is empty, but
 *     we drop it unconditionally to be safe)
 *   - no trimming/folding: every byte including spaces/punctuation
 *     counts exactly as-is
 */
function splitLines(bytes: Buffer): Buffer[] {
  const lines: Buffer[] = [];
  let start = 0;
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] === 0x0a) {
      lines.push(bytes.subarray(start, i));
      start = i + 1;
    }
  }
  // Anything left after the last LF is a trailing partial piece (should
  // be empty per spec, since every line is LF-terminated) - drop it.
  return lines;
}

/**
 * Manacher's algorithm computed directly on the byte array, without the
 * usual "^#a#b#...#$" separator transform (the input alphabet may
 * legitimately contain '^', '#', '$', so that transform would corrupt
 * the data). Instead we track odd-length and even-length palindrome
 * radii separately:
 *
 *   d1[i] = number of elements in the odd-length palindrome centered at i
 *           (counting i itself), i.e. the palindrome spans
 *           [i - (d1[i]-1), i + (d1[i]-1)]. Length of that palindrome is
 *           2*d1[i] - 1.
 *
 *   d2[i] = number of elements in the even-length palindrome whose right
 *           half starts at i, i.e. the palindrome spans
 *           [i - d2[i], i + d2[i] - 1]. Length of that palindrome is
 *           2*d2[i].
 *
 * Both arrays are filled in O(n) total using the standard Manacher
 * center/right-boundary bookkeeping (mirroring previously computed
 * radii, then expanding only when needed).
 *
 * Returns the overall longest palindromic substring length for the line.
 */
function longestPalindromeLength(s: Buffer): number {
  const n = s.length;
  if (n === 0) return 0;

  let answer = 1; // any single byte is a palindrome of length 1

  // --- Odd-length palindromes (d1) ---
  {
    const d1 = new Int32Array(n);
    let l = 0,
      r = -1; // current rightmost-reaching palindrome's [l, r] bounds
    for (let i = 0; i < n; i++) {
      let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
      while (i - k >= 0 && i + k < n && s[i - k] === s[i + k]) {
        k++;
      }
      d1[i] = k;
      if (i + k - 1 > r) {
        l = i - k + 1;
        r = i + k - 1;
      }
      const len = 2 * k - 1;
      if (len > answer) answer = len;
    }
  }

  // --- Even-length palindromes (d2) ---
  if (n >= 2) {
    const d2 = new Int32Array(n);
    let l = 0,
      r = -1;
    for (let i = 0; i < n; i++) {
      let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
      while (i - k - 1 >= 0 && i + k < n && s[i - k - 1] === s[i + k]) {
        k++;
      }
      d2[i] = k;
      if (i + k - 1 > r) {
        l = i - k;
        r = i + k - 1;
      }
      const len = 2 * k;
      if (len > answer) answer = len;
    }
  }

  return answer;
}

function main(): void {
  const entries = readdirSync(INPUT_DIR);
  const inFiles = entries.filter((name) => name.endsWith(".in"));
  if (inFiles.length !== 1) {
    throw new Error(
      `expected exactly one .in file in ${INPUT_DIR}, found ${inFiles.length}`,
    );
  }
  const inFileName = inFiles[0];
  const id = basename(inFileName, ".in");

  const bytes = readFileSync(join(INPUT_DIR, inFileName));
  // A genuinely empty .in file (0 bytes) is not spec'd explicitly; we
  // treat it as zero lines (not one empty line), so the output file
  // ends up empty too. Any non-empty content always ends in a LF per
  // spec, so splitLines() handles it from byte 0 onward.
  const lines = bytes.length === 0 ? [] : splitLines(bytes);

  const results: string[] = new Array(lines.length);
  for (let i = 0; i < lines.length; i++) {
    results[i] = String(longestPalindromeLength(lines[i]));
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  const outPath = join(OUTPUT_DIR, `${id}.out`);
  const outContent = results.length === 0 ? "" : results.join("\n") + "\n";
  writeFileSync(outPath, outContent);
}

main();
