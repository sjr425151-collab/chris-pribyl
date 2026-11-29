#!/usr/bin/env python3
"""Creative-test statistics (stdlib only).

  ab_stats.py size --p0 0.02 --mde-rel 0.25 [--alpha 0.05 --power 0.8]
  ab_stats.py mde  --p0 0.02 --n 20000 [--alpha 0.05 --power 0.8]
  ab_stats.py compare DATA.csv --success COL --trials COL [--control ID] [--alpha 0.05]
      [--randomized] [--p0-for-power 0.02 --mde-rel 0.25]
CSV needs an 'arm' column plus the success/trials columns.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import sys
from statistics import NormalDist

N = NormalDist()


def wilson(k: int, n: int, alpha: float = 0.05) -> tuple[float, float]:
    if n == 0:
        return (0.0, 1.0)
    z = N.inv_cdf(1 - alpha / 2)
    p = k / n
    den = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / den
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return (max(0.0, centre - half), min(1.0, centre + half))


def two_prop_z(k1: int, n1: int, k2: int, n2: int) -> tuple[float, float]:
    p = (k1 + k2) / (n1 + n2)
    se = math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2))
    if se == 0:
        return 0.0, 1.0
    z = (k2 / n2 - k1 / n1) / se
    return z, 2 * (1 - N.cdf(abs(z)))


def sample_size(p0: float, mde_rel: float, alpha: float = 0.05, power: float = 0.8) -> int:
    """Per-arm n for a two-sided two-proportion test detecting p0 -> p0*(1+mde_rel)."""
    p1 = p0 * (1 + mde_rel)
    za, zb = N.inv_cdf(1 - alpha / 2), N.inv_cdf(power)
    pbar = (p0 + p1) / 2
    num = (za * math.sqrt(2 * pbar * (1 - pbar)) + zb * math.sqrt(p0 * (1 - p0) + p1 * (1 - p1))) ** 2
    return math.ceil(num / (p1 - p0) ** 2)


def mde(p0: float, n: int, alpha: float = 0.05, power: float = 0.8) -> float:
    """Smallest relative lift detectable with n per arm (bisection on sample_size)."""
    lo, hi = 1e-4, 50.0
    for _ in range(100):
        mid = (lo + hi) / 2
        if sample_size(p0, mid, alpha, power) > n:
            lo = mid
        else:
            hi = mid
    return hi


def holm(pvals: dict[str, float], alpha: float = 0.05) -> dict[str, bool]:
    order = sorted(pvals.items(), key=lambda kv: kv[1])
    m, out, stop = len(order), {}, False
    for i, (k, p) in enumerate(order):
        if stop or p > alpha / (m - i):
            stop = True
            out[k] = False
        else:
            out[k] = True
    return out


def compare(rows: list[dict], control: str | None, alpha: float, randomized: bool,
            p0_power: float | None, mde_rel: float | None) -> dict:
    arms = {r["arm"]: (int(r["k"]), int(r["n"])) for r in rows}
    control = control or next(iter(arms))
    kc, nc = arms[control]
    req = sample_size(p0_power, mde_rel, alpha) if p0_power and mde_rel else None
    res, pv = {}, {}
    for arm, (k, n) in arms.items():
        lo, hi = wilson(k, n, alpha)
        res[arm] = {"k": k, "n": n, "rate": round(k / n, 6) if n else None, "ci": [round(lo, 6), round(hi, 6)],
                    "underpowered": (req is not None and n < req)}
        if arm != control:
            z, p = two_prop_z(kc, nc, k, n)
            res[arm].update({"z_vs_control": round(z, 3), "p_raw": round(p, 6)})
            pv[arm] = p
    sig = holm(pv, alpha)
    for arm, s in sig.items():
        res[arm]["significant_holm"] = s
    winners = [a for a, s in sig.items() if s and res[a]["rate"] > res[control]["rate"]]
    under = any(v["underpowered"] for v in res.values())
    if under:
        decision = "NO_DECISION: underpowered (n below pre-computed requirement)"
    elif winners:
        decision = f"{'CAUSAL' if randomized else 'OBSERVATIONAL'} evidence favours {winners} over {control}"
    else:
        decision = "NO_SIGNIFICANT_DIFFERENCE"
    return {"control": control, "alpha": alpha, "correction": "holm", "required_n_per_arm": req,
            "randomized": randomized, "arms": res, "decision": decision}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("size"); s.add_argument("--p0", type=float, required=True); s.add_argument("--mde-rel", type=float, required=True)
    m = sub.add_parser("mde"); m.add_argument("--p0", type=float, required=True); m.add_argument("--n", type=int, required=True)
    c = sub.add_parser("compare"); c.add_argument("csv"); c.add_argument("--success", required=True); c.add_argument("--trials", required=True)
    c.add_argument("--control"); c.add_argument("--randomized", action="store_true")
    c.add_argument("--p0-for-power", type=float); c.add_argument("--mde-rel", type=float)
    for p in (s, m, c):
        p.add_argument("--alpha", type=float, default=0.05)
    for p in (s, m):
        p.add_argument("--power", type=float, default=0.8)
    a = ap.parse_args(argv)
    if a.cmd == "size":
        out = {"per_arm_n": sample_size(a.p0, a.mde_rel, a.alpha, a.power), "p0": a.p0, "mde_rel": a.mde_rel}
    elif a.cmd == "mde":
        out = {"mde_rel": round(mde(a.p0, a.n, a.alpha, a.power), 4), "p0": a.p0, "n_per_arm": a.n}
    else:
        with open(a.csv, newline="", encoding="utf-8") as fh:
            rows = [{"arm": r["arm"], "k": r[a.success], "n": r[a.trials]} for r in csv.DictReader(fh)]
        out = compare(rows, a.control, a.alpha, a.randomized, a.p0_for_power, a.mde_rel)
    print(json.dumps(out, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
