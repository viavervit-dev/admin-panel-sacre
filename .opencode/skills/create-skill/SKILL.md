---
name: create-skill
description: "Use when writing a new skill for this project: a repeated pattern, a repo convention, or a multi-step workflow."
license: Apache-2.0
metadata:
  author: "theasintota"
  version: "1.0"
---

## Activation Contract

Write a skill when knowledge must be applied repeatedly and an agent would otherwise guess: a repo convention that contradicts generic practice, a workflow with real ordering constraints, or a decision tree that recurs. Not for one-off tasks, and not for what documentation already covers. To audit or refactor existing skills, use `improve-skill`.

## Hard Rules

1. **A skill is a runtime contract for an LLM, not documentation.** Imperative instructions, no history, no motivation.
2. **Location:** `.opencode/skills/<kebab-case-name>/SKILL.md`. Names are verb-object, like `create-commit` and `plan-commits`.
3. **`description` is one quoted line starting with `Use when`, ≤160 chars.** Never `Trigger:` in frontmatter: this repo moved triggers out on purpose.
4. **Frontmatter carries** `name`, `description`, `license`, `metadata.author`, `metadata.version`.
5. **Body budget:** target 180–450 tokens, 700 is the maximum, 1000 the hard limit. Overflow goes to `references/` (explanation) or `assets/` (templates).
6. **Section order:** Activation Contract → Hard Rules → Decision Gates → Execution Steps → Output Contract → References.
7. **A command written in a skill gets executed.** Include only read-only or idempotent commands; never one that rewrites the user's files.
8. **Grant access in the agent allow-lists.** `.opencode/opencode.jsonc` lists, per agent, a `skill * deny` rule followed by one `skill <id> allow` rule per skill. Add the new skill id to every agent that must load it. A skill that is not listed cannot be loaded by anyone: the `skill` tool is denied, not merely unused. This step is part of creating the skill, not a follow-up.
9. **The description carries the trigger words.** The agent matches on the frontmatter description, so it must name the situation in the words the user says, in Spanish and English.

## Decision Gates

| Need | Where it goes |
| --- | --- |
| Template, schema, fixture | `assets/` |
| Conceptual detail, long examples | `references/` |
| Explanation where a rule belongs | Rewrite it as a hard rule |
| Branching buried in prose | A compact decision table |
| Trigger words the user actually says | The registry row, bilingual |
| An operation that overwrites files | Document the manual step; do not script it |
| Intent already owned by a skill | `improve-skill`, not a second skill |

## Execution Steps

1. Confirm the intent is unowned: list `.opencode/skills` and grep the skill descriptions for the intent.
2. Pick a free verb-object kebab-case name.
3. Write `SKILL.md` in the required section order.
4. Add `references/` or `assets/` only for material that would break rule 5.
5. Add the `skill <id> allow` entries to the allow-list of every agent that needs the skill in `.opencode/opencode.jsonc`.
6. Verify: `Use when` prefix and length, no `Trigger:` in frontmatter, no destructive command, and the skill id present in each intended agent's allow-list.
7. Report the files written and the allow-list entries added.

## Output Contract

- Files created, with paths.
- The allow-list entries added, exactly as written.
- The `description` line and its character count.
- Anything moved out of the body, and why.
- Open decisions the user still has to make.

## References

- `.opencode/skills/create-commit/SKILL.md` — the repo's most mature skill shape.
- `.opencode/opencode.jsonc` — the per-agent `skill` allow-lists that decide who can load what.
