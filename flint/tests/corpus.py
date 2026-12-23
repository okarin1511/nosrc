"""Compiles every Python/Codon program the benchmark produced with flintc and checks its output.

Usage: python3 flint/tests/corpus.py [substring-filter]
"""
import glob
import os
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BENCH = os.path.join(ROOT, "experiments", "langbench")
FLINTC = os.path.join(ROOT, "flint", "flintc.py")
only = sys.argv[1] if len(sys.argv) > 1 else ""

passed = 0
dirs = sorted(glob.glob(os.path.join(BENCH, "out", "*-python-*")) + glob.glob(os.path.join(BENCH, "out", "*-codon-*")))
dirs = [d for d in dirs if only in d]
for d in dirs:
    name = os.path.basename(d)
    task = name.split("-")[0]
    exe = os.path.join(d, "flint_prog")
    t0 = time.time()
    try:
        r = subprocess.run([sys.executable, FLINTC, "build", os.path.join(d, "main.py"), "-o", exe],
                           capture_output=True, text=True, timeout=60)
    except subprocess.TimeoutExpired:
        sys.stdout.write(f"HANG    {name}: compile took over 60s\n")
        continue
    ct = time.time() - t0
    mode = "native"
    cmd = [exe]
    if r.returncode != 0:
        mode = "hybrid"  # what `flint run` does when the whole program does not compile
        cmd = [os.environ.get("FLINT_PYTHON", sys.executable), os.path.join(ROOT, "flint", "flint_hybrid.py"),
               os.path.join(d, "main.py")]
    with open(os.path.join(BENCH, "inputs", task + ".in")) as f:
        t1 = time.time()
        try:
            p = subprocess.run(cmd, stdin=f, capture_output=True, text=True, timeout=120)
        except subprocess.TimeoutExpired:
            sys.stdout.write(f"HANG    {name}: run took over 60s\n")
            continue
        rt = time.time() - t1
    want = open(os.path.join(BENCH, "inputs", task + ".out")).read().strip()
    got = p.stdout.strip()
    if got == want:
        passed += 1
        sys.stdout.write(f"PASS    {name}  {mode}  compile {ct:.2f}s  run {rt * 1000:.0f}ms\n")
    else:
        sys.stdout.write(f"WRONG   {name} ({mode}): {(got or p.stderr)[-200:]!r}\n")
sys.stdout.write(f"\n{passed}/{len(dirs)} pass\n")
