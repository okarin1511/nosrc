"""Writes inputs/<task>.in and the reference answer inputs/<task>.out for every task."""
import os
import random
import sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "inputs")
os.makedirs(OUT, exist_ok=True)
rng = random.Random(42)


def write(name, data, answer):
    with open(os.path.join(OUT, name + ".in"), "w") as f:
        f.write(data)
    with open(os.path.join(OUT, name + ".out"), "w") as f:
        f.write(answer.rstrip("\n") + "\n")
    sys.stdout.write(f"{name}: {len(data) / 1e6:.1f} MB\n")


def wordfreq():
    vocab = ["".join(rng.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(rng.randint(2, 9))) for _ in range(5000)]
    weights = [1 / (i + 1) for i in range(len(vocab))]
    words = rng.choices(vocab, weights, k=3_000_000)
    seps = [" ", " ", " ", ", ", ". ", "\n", "-", "  ", "'s "]
    data = "".join(w.capitalize() if rng.random() < 0.1 else w for w in words for _ in [0])
    parts = []
    for w in words:
        parts.append(w.upper() if rng.random() < 0.05 else w)
        parts.append(rng.choice(seps))
    data = "".join(parts)
    counts = {}
    cur = []
    for ch in data.lower():
        if "a" <= ch <= "z":
            cur.append(ch)
        elif cur:
            w = "".join(cur)
            counts[w] = counts.get(w, 0) + 1
            cur = []
    if cur:
        w = "".join(cur)
        counts[w] = counts.get(w, 0) + 1
    top = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[:10]
    write("wordfreq", data, "\n".join(f"{w} {c}" for w, c in top))


def primes():
    n = 50_000_000
    sieve = bytearray([1]) * (n + 1)
    sieve[0] = sieve[1] = 0
    for i in range(2, int(n ** 0.5) + 1):
        if sieve[i]:
            sieve[i * i::i] = bytearray(len(range(i * i, n + 1, i)))
    count = sum(sieve)
    largest = n - sieve[::-1].index(1)
    write("primes", f"{n}\n", f"{count} {largest}")


def grid():
    h, w = 2000, 2000
    rows = ["".join("#" if rng.random() < 0.3 else "." for _ in range(w)) for _ in range(h)]
    rows[0] = "." + rows[0][1:]
    rows[-1] = rows[-1][:-1] + "."
    dist = [[-1] * w for _ in range(h)]
    dist[0][0] = 0
    q = [(0, 0)]
    for r, c in q:
        d = dist[r][c] + 1
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < h and 0 <= nc < w and rows[nr][nc] == "." and dist[nr][nc] < 0:
                dist[nr][nc] = d
                q.append((nr, nc))
    write("grid", f"{h} {w}\n" + "\n".join(rows) + "\n", str(dist[h - 1][w - 1]))


def collatz():
    n = 5_000_000
    cache = [0] * n
    cache[1] = 1
    best, best_len = 1, 1
    for s in range(2, n):
        x, steps, path = s, 0, []
        while x >= n or cache[x] == 0:
            path.append(x)
            x = x // 2 if x % 2 == 0 else 3 * x + 1
        length = cache[x]
        for v in reversed(path):
            length += 1
            if v < n:
                cache[v] = length
        if cache[s] > best_len:
            best, best_len = s, cache[s]
    write("collatz", f"{n}\n", f"{best} {best_len}")


def logs():
    endpoints = ["/api/users", "/api/orders", "/api/login", "/api/search", "/health", "/api/cart", "/api/pay"]
    lines, stats = [], {}
    for i in range(2_000_000):
        ep = rng.choice(endpoints)
        status = rng.choices([200, 201, 404, 500, 503], [80, 5, 8, 4, 3])[0]
        lat = int(rng.lognormvariate(3.5, 0.8))
        lines.append(f"{1700000000 + i} u{rng.randint(1, 50000)} {ep} {status} {lat}")
        stats.setdefault(ep, []).append((status, lat))
    out = []
    for ep in sorted(stats):
        rows = stats[ep]
        lats = sorted(l for _, l in rows)
        p95 = lats[-(-95 * len(lats) // 100) - 1]
        errors = sum(1 for s, _ in rows if s >= 500)
        out.append(f"{ep} {len(rows)} {p95} {errors}")
    write("logs", "\n".join(lines) + "\n", "\n".join(out))


def intervals():
    n = 2_000_000
    ivs = []
    for _ in range(n):
        a = rng.randint(0, 1_000_000_000)
        ivs.append((a, a + rng.randint(1, 400)))
    merged, total, cur = 0, 0, None
    for a, b in sorted(ivs):
        if cur is None or a > cur[1]:
            if cur:
                total += cur[1] - cur[0]
            merged += 1
            cur = [a, b]
        else:
            cur[1] = max(cur[1], b)
    total += cur[1] - cur[0]
    write("intervals", f"{n}\n" + "\n".join(f"{a} {b}" for a, b in ivs) + "\n", f"{merged} {total}")


for task in sys.argv[1:] or ["wordfreq", "primes", "grid", "collatz", "logs", "intervals"]:
    globals()[task]()
