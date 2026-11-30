# New skill template

1. Copy an existing `AIW-Sxx-*/spec.json` as a starting point. Never reuse an ID; IDs AIW-S01…S18 are allocated, and new IDs need a schema change approved by the Founder.
2. Fill in all twelve required sections (docs/04 §1). Use specific content; do not leave placeholders.
3. Add a `SKILL.md` **only** when the skill has a built development-time component. Use front-matter `name` and `description`, a short procedure, and links into `references/` (progressive disclosure).
4. Put deterministic work in `scripts/`, with tests next to it (`*.test.mjs`).
5. Run `node tools/validate-skills.mjs` and `npm test` before committing.
