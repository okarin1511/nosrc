// Each task reads all of stdin and prints to stdout. Inputs are tens of MB, so
// runtime speed shows up.
export const TASKS = {
  wordfreq: `Read text from stdin (about 20 MB). Lowercase ASCII letters. A word is a maximal run of letters a-z; every other character separates words.
Print the 10 most frequent words, one per line as "<word> <count>", by count descending, ties broken alphabetically ascending.`,
  primes: `Read one integer N (up to 50,000,000) from stdin.
Print "<count> <largest>": the number of primes <= N and the largest prime <= N.`,
  grid: `Read "H W" on the first line, then H lines of W characters each: '.' is open, '#' is a wall (H, W up to 2000).
Moving up, down, left or right between open cells, print the minimum number of moves from the top-left cell to the bottom-right cell, or -1 if unreachable.`,
  collatz: `Read one integer N (up to 5,000,000) from stdin.
For every start s with 1 <= s < N, the Collatz chain length counts the terms from s down to 1 inclusive (n -> n/2 if even, 3n+1 if odd; length of 1 is 1).
Print "<s> <length>" for the start with the longest chain; on a tie, the smallest s. Intermediate values exceed 32 bits.`,
  logs: `Read lines from stdin (2,000,000 lines, about 70 MB), each "<timestamp> <user> <endpoint> <status> <latency_ms>", space separated, all integers except user and endpoint.
For each endpoint, in ascending byte order of the endpoint string, print "<endpoint> <requests> <p95> <errors>" where p95 is the nearest-rank 95th percentile latency (the value at 1-based rank ceil(0.95 * requests) in ascending order) and errors counts status >= 500.`,
  intervals: `Read N on the first line (2,000,000), then N lines "a b" with integers 0 <= a < b <= 2,000,000,000, the half-open interval [a, b).
Merge intervals that overlap or touch (b of one >= a of the next). Print "<merged> <covered>": the number of merged intervals and the total covered length.`,
}

export const LANGS = {
  c: { file: 'main.c', name: 'C (C17, standard library only)', build: ['clang', '-O2', '-o', 'prog', 'main.c', '-lm'], run: ['./prog'] },
  rust: { file: 'main.rs', name: 'Rust (edition 2021, std only, no crates)', build: ['rustc', '-O', '--edition', '2021', '-o', 'prog', 'main.rs'], run: ['./prog'] },
  go: { file: 'main.go', name: 'Go (standard library only)', build: ['go', 'build', '-o', 'prog', 'main.go'], run: ['./prog'] },
  js: { file: 'main.cjs', name: 'JavaScript (Node.js 22, CommonJS, no packages)', build: null, run: ['node', 'main.cjs'] },
  python: { file: 'main.py', name: 'Python 3.9 (standard library only)', build: null, run: ['python3', 'main.py'] },
  cpp: { file: 'main.cpp', name: 'C++ (C++20, standard library only)', build: ['clang++', '-std=c++20', '-O2', '-I', new URL('./shim', import.meta.url).pathname, '-o', 'prog', 'main.cpp'], run: ['./prog'] },
  nim: { file: 'main.nim', name: 'Nim 2.4 (standard library only)', build: ['nim', 'c', '-d:release', '--hints:off', '-o:prog', 'main.nim'], run: ['./prog'] },
  codon: { file: 'main.py', name: 'Codon (the Python compiler; Python syntax, compiled to native code, standard library only)', build: [process.env.CODON ?? 'codon', 'build', '-release', '-o', 'prog', 'main.py'], run: ['./prog'] },
}

// Same as python, but written for no human reader at all.
LANGS.pymin = { ...LANGS.python, name: 'Python 3.9 (standard library only), written for machines only: no human will ever read it. Minify it: one-letter names, no comments, no blank lines, minimal whitespace, semicolons to join statements, lambdas over defs where shorter' }

// Flint: Python syntax compiled to native code. The model gets the one-page reference.
const FLINT_REF = (await import('node:fs')).readFileSync(new URL('../../../flintlang/packages/flint/src/flintlang/FLINT.md', import.meta.url), 'utf8')
LANGS.flint = {
  file: 'main.py',
  name: `Flint. Reference:\n\n${FLINT_REF}`,
  build: [process.env.FLINT || new URL('../../../flintlang/packages/flint/bin/flint', import.meta.url).pathname, 'build', 'main.py', '-o', 'prog'],
  run: ['./prog'],
}
