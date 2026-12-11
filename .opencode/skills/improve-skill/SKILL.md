---
name: improve-skill
description: "Use when auditing or refactoring an existing SKILL.md in this project. For a brand-new skill use create-skill."
license: Apache-2.0
metadata:
  author: "theasintota"
  version: "1.0"
---

## Activation Contract

Audit, normalize, or refactor existing `SKILL.md` files. For a new skill, use `create-skill` instead.

Default to audit-only: produce findings, do not edit. Edit only when the user explicitly asks to apply them.

## Hard Rules

1. **`SKILL.md` is the source of truth.** Preserve intent, activation semantics, hard rules and output requirements. This is a refactor, not a rewrite to your taste.
2. **The conventions are `create-skill`'s.** Read it before judging anything; do not invent a competing style contract.
3. **Never delete content silently.** Long prose moves to `references/` or `assets/`; it does not evaporate.
4. **Do not invent triggers, policies or domain rules.** Ambiguous intent gets reported, never rewritten.
5. **Access lives in the agent allow-lists.** `.opencode/opencode.jsonc` holds, per agent, a `skill * deny` rule plus one `skill <id> allow` rule per skill. A skill missing from an agent's list cannot be loaded by it: the tool is denied. Propose the exact entries; the user applies them.
6. **Never reset a skill file with git.** The corpus lives uncommitted: `git checkout -- <path>` and `git restore` destroy work with no diff to warn you afterwards.

## Decision Gates

| Situation | Action |
| --- | --- |
| Frontmatter incomplete or unquoted | Fix `name`, quoted one-line `description`, `license`, `metadata` |
| `description` carries `Trigger:` or exceeds 160 chars | Shorten to `Use when …`; triggers go to the registry row |
| Body over budget | Keep the rules, move examples out |
| Reads like a tutorial | Convert to runtime instructions |
| Branching hidden in prose | Collapse into a decision table |
| A destructive command sits in the skill | Flag it as a defect and propose removal |
| Rules conflict, or intent is unclear | Report only |

## Execution Steps

1. Read `.opencode/skills/create-skill/SKILL.md` and use it as the rubric.
2. Select targets by scanning `.opencode/skills/*/SKILL.md`; the per-agent allow-lists in `.opencode/opencode.jsonc` say which agents can load which skill.
3. Audit each: frontmatter, description shape and length, section order, budget, actionability, decision gates, output contract, references that actually resolve.
4. Report by severity with the exact replacement text.
5. On explicit apply: edit the safe items, preserve the rest, create supporting files instead of growing the body.
6. Hand over any allow-list entry the new or renamed skill needs; never rewrite the allow-lists wholesale.

## Output Contract

- Skills audited, with paths.
- Findings grouped by severity, each with exact proposed changes.
- Files changed, only in apply mode.
- Allow-list entries the user must add by hand.
- Ambiguities that need a human decision.

## References

- `.opencode/skills/create-skill/SKILL.md` — normative conventions. Required before any audit.
- `.opencode/opencode.jsonc` — the per-agent `skill` allow-lists: who can load what.
