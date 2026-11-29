# Native skill discovery and invocation evidence

Date: 2026-11-29 · Claude Code 2.1.332 · repo branch claude/spotlight-ai-ads-pilot-rm2kzp

1. In the session that created the skills, `Skill(modular-ad-production)` returned
   `Unknown skill` — the skill registry is loaded at session start, so skills created
   mid-session are not discoverable until a new session begins.
2. A fresh headless session (`claude -p ... --allowedTools Skill`) from the repo root returned:

```
Skills whose names contain 'ad-' or 'modular':
- ad-creative-qa
- ad-performance-intelligence
- modular-ad-production

First heading line of the loaded skill instructions:
`# Modular Advertising Content Production (SLM-ACA-SKILL-001 v0.1.0)`
```

Result: all three project skills are natively discovered from `.claude/skills/` and
`modular-ad-production` is independently invocable.
