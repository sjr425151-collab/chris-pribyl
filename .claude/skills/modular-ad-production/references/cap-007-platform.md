# SLM-ACA-SKILL-007 — Platform-Specific Creative Optimization (Meta first)

**Verification status (2026-11-29):** this environment's network blocked direct access to Meta
domains. Items marked *[Meta via search]* come from search summaries of Meta pages; *[secondary]*
from third-party sources. Re-verify against the live Meta Ads Guide and Transparency Center before
any publication.

## Formats
| Placement | Master | Notes |
|---|---|---|
| Reels / Stories | 9:16, 1080×1920 minimum (1440×2560 sharper option) | [secondary] Stories ≤15 s play uncut; longer split into cards [secondary] |
| Feed | 4:5 (re-layout from 9:16 master) | [secondary] |
| Square fallback | 1:1 | Only if a placement needs it |
Reels maximum duration: sources conflict → **unverified**; design core meats to also work ≤15 s.

## Safe zones (9:16)
Keep text/logos/key elements out of top ~14%, bottom ~35% (Reels) / ~20% (Stories), ~6% each side
[secondary, consistent across several tools]. Meta's help pages state the rule qualitatively
[secondary]. Production default: design to the stricter Reels zone.

## Sound-off and branding
Use captions for sound-off viewers *[Meta via search: "10 video best practices", Meta for Creators]*.
Brand/product within the first few seconds [secondary, Meta-branded guide]. The "3-second hook"
rule and "85% watch muted" figure are **unverified** as Meta statements; do not cite them.

## Andromeda and creative diversification
- Andromeda is Meta's ads retrieval system (announced 2024-12-02) that narrows tens of millions of
  candidates to a few thousand; Meta tied it to Advantage+ and expected creative volume to grow
  *[Meta via search: Engineering at Meta, 2024-12-02]*.
- Meta frames diversification as "a variety of ad formats and concepts" and outcome-based
  [secondary: Marketing Brew, ~2026-09]. No Meta-published recommended number of concepts was found.
- Production rule: diversify by **concept** (awareness × mechanism × problem × visual narrative ×
  format × CTA), not by near-identical variants. `compat.py plan` enforces coverage diversity.

## Policies to check per module
Unrealistic outcomes (no get-rich-quick, no "little to no work", no results testimonials without
qualification); personal attributes (do not assert or imply audience attributes); before/after
restrictions mainly in health/wellness; AI-generated content labelling for Meta-tool output and
mandatory disclosure for social/political ads *[Meta via search: Transparency Center]*.

## Creative fatigue
Ads Manager may show "Creative fatigue / limited" based on cost per result vs prior ads, for
single-creative ad sets [secondary]. Feed this signal to `ad-performance-intelligence`.
