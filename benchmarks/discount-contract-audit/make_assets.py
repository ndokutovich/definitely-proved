#!/usr/bin/env python3
"""Generate the discount article illustrations as SVG into site/assets/.

Run from any directory: python internal/experiments/discount-contract-audit/make_assets.py
Then convert SVG to PNG with ImageMagick (see commands in README).
"""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT
while not (REPO / "tools" / "dp" / "Cargo.toml").is_file() and REPO != REPO.parent:
    REPO = REPO.parent
ASSETS = REPO / "site" / "assets"
DARK = "#0e1b18"
PAPER = "#efeee7"
INK = "#192825"
TEAL = "#2f7d6b"
GREEN = "#4ade80"
AMBER = "#e0b14f"
CORAL = "#e76f51"


def svg_cover():
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="Cover: a crab cashier holds two verified receipts, 20 cents and 80 cents.">
  <defs>
    <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M 26 0 L 0 0 0 26" fill="none" stroke="#2a403b" stroke-opacity="0.55" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="{DARK}"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <g font-family="'DejaVu Sans', Arial, sans-serif">
    <g transform="translate(56 44)">
      <rect x="0" y="7" width="5" height="14" fill="{GREEN}"/><rect x="8" y="3" width="5" height="18" fill="{GREEN}"/>
      <rect x="16" y="9" width="5" height="12" fill="{GREEN}"/><rect x="24" y="0" width="5" height="21" fill="{GREEN}"/>
      <text x="40" y="17" font-size="15" font-weight="700" letter-spacing="3.2" fill="#9ee6cf">DEFINITELY PROVED</text>
    </g>
    <text x="1144" y="61" text-anchor="end" font-size="14" letter-spacing="2.4" fill="#9fb8b1">DISCOUNT / CONTRACT AUDIT</text>
    <text x="56" y="184" font-size="64" font-weight="800" letter-spacing="-1.5" fill="#f5f0e6">We Formally Verified</text>
    <text x="56" y="254" font-size="64" font-weight="800" letter-spacing="-1.5" fill="#f5f0e6">the <tspan fill="{AMBER}">Wrong</tspan> Function</text>
    <text x="60" y="316" font-size="24" fill="#c9d8d2">Seven contracts, three implementations, and</text>
    <text x="60" y="350" font-size="24" fill="#c9d8d2"><tspan fill="{GREEN}" font-weight="700">2⁹⁹</tspan> valid ways to calculate a discount.</text>
    <line x1="60" y1="396" x2="560" y2="396" stroke="#314b45" stroke-width="1"/>
    <text x="60" y="434" font-size="22" fill="{CORAL}" font-family="'DejaVu Sans Mono', Consolas, monospace">20% off $1.00 → 20¢ instead of 80¢</text>
    <text x="60" y="472" font-size="18" fill="#9fb8b1">Rattle accepted the proof. dp diff reported an improvement.</text>

    <!-- crab cashier -->
    <g transform="translate(920 392)">
      <!-- claws -->
      <g fill="none" stroke="{CORAL}" stroke-width="16" stroke-linecap="round">
        <path d="M -70 -34 C -136 -86 -168 -140 -152 -172"/>
        <path d="M 70 -34 C 136 -86 168 -140 152 -172"/>
      </g>
      <path d="M -152 -172 C -196 -194 -202 -158 -174 -148 L -148 -166 Z" fill="{CORAL}"/>
      <path d="M 152 -172 C 196 -194 202 -158 174 -148 L 148 -166 Z" fill="{CORAL}"/>
      <path d="M -180 -168 L -152 -176" stroke="{DARK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M 180 -168 L 152 -176" stroke="{DARK}" stroke-width="5" stroke-linecap="round"/>
      <!-- legs -->
      <g stroke="{CORAL}" stroke-width="10" stroke-linecap="round">
        <path d="M -86 42 L -132 70 L -150 66"/><path d="M -80 58 L -122 90 L -140 88"/>
        <path d="M 86 42 L 132 70 L 150 66"/><path d="M 80 58 L 122 90 L 140 88"/>
      </g>
      <!-- body -->
      <ellipse cx="0" cy="20" rx="102" ry="78" fill="{CORAL}"/>
      <ellipse cx="0" cy="30" rx="72" ry="52" fill="#f08a6f"/>
      <!-- apron / cashier badge -->
      <path d="M -58 44 Q 0 30 58 44 L 62 118 Q 0 138 -62 118 Z" fill="#f5f0e6"/>
      <path d="M -62 46 Q 0 34 62 46" fill="none" stroke="{TEAL}" stroke-width="8"/>
      <rect x="-24" y="70" width="48" height="24" rx="5" fill="{DARK}"/>
      <text x="0" y="87" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1" fill="{GREEN}">CASHIER</text>
      <!-- eyes -->
      <g stroke="{CORAL}" stroke-width="9" stroke-linecap="round">
        <path d="M -26 -46 L -30 -86"/><path d="M 26 -46 L 30 -86"/>
      </g>
      <circle cx="-30" cy="-98" r="21" fill="#f5f0e6"/><circle cx="30" cy="-98" r="21" fill="#f5f0e6"/>
      <circle cx="-25" cy="-98" r="10" fill="{DARK}"/><circle cx="35" cy="-98" r="10" fill="{DARK}"/>
      <circle cx="-21" cy="-102" r="3" fill="#fff"/><circle cx="39" cy="-102" r="3" fill="#fff"/>
      <!-- mouth -->
      <path d="M -20 8 Q 0 20 20 8" fill="none" stroke="{DARK}" stroke-width="4" stroke-linecap="round"/>
    </g>

    <!-- two receipts with VERIFIED stamps -->
    <g transform="translate(700 448)">
      <rect x="0" y="0" width="190" height="142" rx="8" fill="#f5f0e6" stroke="#d8d5c6" stroke-width="2"/>
      <text x="16" y="26" font-size="12" font-weight="700" letter-spacing="1.4" fill="#6b7a75">RECEIPT A</text>
      <text x="16" y="62" font-size="32" font-weight="800" fill="{INK}">20¢</text>
      <line x1="16" y1="78" x2="174" y2="78" stroke="#c9c6b7" stroke-width="1"/>
      <text x="16" y="98" font-size="11" fill="#6b7a75">$1.00 − 20%</text>
      <g transform="translate(146 46) rotate(-10)">
        <circle cx="0" cy="0" r="26" fill="none" stroke="{TEAL}" stroke-width="2.5" stroke-dasharray="3 3"/>
        <circle cx="0" cy="0" r="20" fill="none" stroke="{TEAL}" stroke-width="1.6"/>
        <text x="0" y="2" text-anchor="middle" font-size="8.5" font-weight="800" letter-spacing="0.7" fill="{TEAL}">VERIFIED</text>
        <path d="M -6 12 L -2 16 L 8 7" fill="none" stroke="{TEAL}" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </g>
    <g transform="translate(920 448)">
      <rect x="0" y="0" width="190" height="142" rx="8" fill="#f5f0e6" stroke="#d8d5c6" stroke-width="2"/>
      <text x="16" y="26" font-size="12" font-weight="700" letter-spacing="1.4" fill="#6b7a75">RECEIPT B</text>
      <text x="16" y="62" font-size="32" font-weight="800" fill="{INK}">80¢</text>
      <line x1="16" y1="78" x2="174" y2="78" stroke="#c9c6b7" stroke-width="1"/>
      <text x="16" y="98" font-size="11" fill="#6b7a75">$1.00 − 20%</text>
      <g transform="translate(146 46) rotate(-10)">
        <circle cx="0" cy="0" r="26" fill="none" stroke="{TEAL}" stroke-width="2.5" stroke-dasharray="3 3"/>
        <circle cx="0" cy="0" r="20" fill="none" stroke="{TEAL}" stroke-width="1.6"/>
        <text x="0" y="2" text-anchor="middle" font-size="8.5" font-weight="800" letter-spacing="0.7" fill="{TEAL}">VERIFIED</text>
        <path d="M -6 12 L -2 16 L 8 7" fill="none" stroke="{TEAL}" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </g>
    <text x="810" y="608" text-anchor="middle" font-size="13" fill="#9fb8b1">Both receipts pass the proof. One still charges the wrong quantity.</text>
  </g>
</svg>
'''


def svg_contract_space():
    counts = json.load(open(ROOT / "count_schedules.json"))["contracts_at_price_101"]
    items = [
        ("C_bounds", "102¹⁰¹", math.log10(int(counts["C_bounds"]["value"])),
         "only bounds (0..101 per discount)"),
        ("D_endpoints", "102⁹⁹", math.log10(int(counts["D_endpoints"]["value"])),
         "bounds + 0% and 100% endpoints"),
        ("E_monotonic", "C(200, 99)", math.log10(int(counts["E_monotonic"]["value"])),
         "endpoints + non-increasing"),
        ("F_rounding", "2⁹⁹", math.log10(int(counts["F_rounding"]["value"])),
         "monotonic + rounding < 1 cent"),
        ("A_exact", "1", 0, "exact savings-first rounding"),
        ("B_alternative", "1", 0, "exact final-bill rounding"),
        ("G_wrong_exact", "1", 0, "exact — but the wrong quantity"),
    ]
    x0, x1 = 250, 900
    top, bottom = 104, 478
    plot_w = x1 - x0
    bar_h = 34
    gap = 10
    def px(logv):
        return x0 + (logv / 205.0) * plot_w
    bars = []
    for i, (name, formula, logv, note) in enumerate(items):
        y = top + i * (bar_h + gap)
        if i == 4:
            sep_y = y - gap / 2
            bars.append(f'<line x1="{x0}" y1="{sep_y}" x2="{x1}" y2="{sep_y}" stroke="#8a3d09" stroke-width="1" stroke-dasharray="5 4"/>')
            bars.append(f'<text x="{x1}" y="{sep_y - 4}" text-anchor="end" font-size="10.5" fill="#8a3d09">exact branches — pairwise incomparable</text>')
        w = max(3, px(logv) - x0)
        color = "#b45309" if name == "G_wrong_exact" else ("#4ade80" if logv == 0 else ("#2f7d6b" if name.startswith(("A", "B")) else "#3f8f7b"))
        bars.append(f'<text x="232" y="{y + 23}" text-anchor="end" font-size="13" font-weight="700" fill="{INK}">{name}</text>')
        bars.append(f'<rect x="{x0}" y="{y}" width="{plot_w}" height="{bar_h}" rx="3" fill="#e3e0d4"/>')
        bars.append(f'<rect x="{x0}" y="{y}" width="{w:.1f}" height="{bar_h}" rx="3" fill="{color}"/>')
        label = f"{formula}  ·  {note}"
        if logv == 0:
            bars.append(f'<text x="{x0 + 12}" y="{y + 22}" font-size="12.5" font-weight="700" fill="{INK}">{label}</text>')
        else:
            bars.append(f'<text x="{x0 + w + 10}" y="{y + 22}" font-size="12.5" fill="#334743">{formula}</text>')
    ticks = [0, 50, 100, 150, 200]
    grid = []
    for t in ticks:
        x = px(t)
        grid.append(f'<line x1="{x:.1f}" y1="{top - 8}" x2="{x:.1f}" y2="{bottom}" stroke="#cfcbbb" stroke-dasharray="3 4"/>')
        grid.append(f'<text x="{x:.1f}" y="{bottom + 22}" text-anchor="middle" font-size="12" fill="#6b7a75">10^{t}</text>')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="560" viewBox="0 0 1000 560" role="img" aria-label="Log-scale bar chart of admissible discount schedules at price 101 for contracts C, D, E, F, A, B, G; 10^202 down to 1, with G also 1.">
  <rect width="1000" height="560" fill="{PAPER}"/>
  <g font-family="'DejaVu Sans', Arial, sans-serif">
    <text x="40" y="42" font-size="22" font-weight="800" fill="{INK}">How many discount schedules does each contract allow?</text>
    <text x="40" y="68" font-size="14" fill="#55635e">Price 101 cents, all 101 discounts (0%..100%), logarithmic scale · C→D→E→F is a chain; A, B, G are separate deterministic branches</text>
    {''.join(grid)}
    {''.join(bars)}
    <text x="40" y="538" font-size="12.5" fill="#55635e">D and E both allow 102 outputs at a single call (101¢, 50%), but across all discounts E shrinks the space ~10¹⁴⁰×.</text>
  </g>
</svg>
'''


def svg_price_sweep():
    prices = list(range(100, 201))
    vals = [(p, 100 - math.gcd(p, 100)) for p in prices]
    left, right = 82, 950
    top, bottom = 96, 420
    def px(p):
        return left + (p - 100) / 100.0 * (right - left)
    def py(v):
        return bottom - (v / 100.0) * (bottom - top)
    points = " ".join(f"{px(p):.1f},{py(v):.1f}" for p, v in vals)
    grid = []
    for v in [0, 25, 50, 75, 99]:
        y = py(v)
        grid.append(f'<line x1="{left}" y1="{y:.1f}" x2="{right}" y2="{y:.1f}" stroke="#cfcbbb" stroke-dasharray="3 4"/>')
        grid.append(f'<text x="{left - 10}" y="{y + 4:.1f}" text-anchor="end" font-size="12" fill="#55635e">2^{v}</text>')
    for p in range(100, 201, 10):
        x = px(p)
        grid.append(f'<text x="{x:.1f}" y="{bottom + 22}" text-anchor="middle" font-size="12" fill="#55635e">{p}</text>')
    highlights = [(100, 1), (101, 99), (125, 75), (150, 50), (200, 1)]
    dots = []
    for p, v in highlights:
        x, y = px(p), py(v)
        dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="#b45309" stroke="#fff" stroke-width="1.5"/>')
    labels = [
        (100, 1, "100¢: 1", 10, -14, "start"),
        (101, 99, "101¢: 2^99", 10, 18, "start"),
        (125, 75, "125¢: 2^75", 0, -12, "middle"),
        (150, 50, "150¢: 2^50", 0, -12, "middle"),
        (200, 1, "200¢: 1", -10, -14, "end"),
    ]
    label_svg = []
    for p, v, text, dx, dy, anchor in labels:
        x, y = px(p) + dx, py(v) + dy
        label_svg.append(f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="12.5" font-weight="700" fill="#8a3d09">{text}</text>')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="480" viewBox="0 0 1000 480" role="img" aria-label="Line chart of admissible F discount schedules by price from 100 to 200 cents on a log2 scale; dips at 100, 125, 150, 200.">
  <rect width="1000" height="480" fill="{PAPER}"/>
  <g font-family="'DejaVu Sans', Arial, sans-serif">
    <text x="40" y="42" font-size="22" font-weight="800" fill="{INK}">One extra cent changes everything</text>
    <text x="40" y="68" font-size="14" fill="#55635e">Admissible F schedules vs price, 100..200¢ · N(p) = 2^(100 − gcd(p, 100)) · log₂ scale</text>
    {''.join(grid)}
    <rect x="{left}" y="{top}" width="{right - left}" height="{bottom - top}" fill="none" stroke="#b8b5a5"/>
    <polyline points="{points}" fill="none" stroke="{TEAL}" stroke-width="2.4" stroke-linejoin="round"/>
    {''.join(dots)}
    {''.join(label_svg)}
    <text x="{left}" y="466" font-size="12.5" fill="#55635e">Round prices 100¢, 200¢ allow one schedule. 101¢ allows 2^99 ≈ 6.34 × 10^29. 125¢ and 150¢ dip with gcd 25 and 50.</text>
  </g>
</svg>
'''


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    for name, content in [
        ("discount-cover.svg", svg_cover()),
        ("discount-contract-space.svg", svg_contract_space()),
        ("discount-schedules-by-price.svg", svg_price_sweep()),
    ]:
        (ASSETS / name).write_text(content, encoding="utf-8", newline="\n")
        print("wrote", ASSETS / name)


if __name__ == "__main__":
    main()
