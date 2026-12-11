---
name: plan-commits
description: "Use when deciding how to split a change into reviewable commits: what belongs in each commit, in what order, and which gates must pass before staging."
license: Apache-2.0
metadata:
  author: "theasintota"
  version: "1.0"
---

## Activation Contract

Apply before writing code when the intended change spans more than one deliverable behavior, and before staging when the working tree holds several unrelated changes. This skill decides **boundaries and order** only.

Message drafting is delegated: once a work unit is ready to commit, apply `create-commit` at `.opencode/skills/create-commit/SKILL.md`. Its rules (Spanish nominal phrase, type selection, double `-m`, scope) are authoritative — this skill never restates them. If the two ever disagree, `create-commit` wins.

## Hard Rules

1. **One work unit per commit** — a deliverable behavior, fix, migration, or docs unit. The repo must still typecheck, lint and build after applying only this commit.
2. **Never split by technical layer.** `components`, then `hooks`, then `api` is a wrong split: every commit but the last leaves the feature broken. Split by vertical slice.
3. **Respect the one-way flow when ordering.** A unit moves outward through the layers: `src/shared/` → feature `api/` → `hooks/` → `components/` → `pages/` → routing in `src/app/app.tsx`. A commit that consumes something not yet committed is out of order.
4. **Code promoted to `src/shared/` gets its own commit.** Promotion is justified by a second consumer; bundling it with the first consumer hides that decision inside a feature diff.
5. **Tests travel with the behavior they verify; docs travel with the user-visible change.** Never a trailing `test` or `docs` commit.
6. **Gates close each unit.** `npx tsc -b`, `npm run lint`, `npm test`, `npm run build` must pass on the unit's state. If a gate cannot pass until a later unit exists, the boundary is wrong — merge the units instead of weakening the gate.
7. **Stage by explicit path.** Never `git add -A` or `git add .`: the working tree is planned, not swept. Never run `git checkout HEAD -- <path>` while that path holds uncommitted work.
8. **No AI attribution.** No `Co-Authored-By`, no generated-by footer, conventional commits only.
9. **HARD STOP over the plan.** Show the units, their paths, and the drafted messages, then ask and wait. Never stage or commit without an explicit answer.

## Work Unit Checklist

Before proposing the plan, confirm:

- [ ] Each commit has one clear purpose and one reviewable diff.
- [ ] No commit contains another feature's internals (a feature never imports another feature's `api/` or `hooks/`).
- [ ] Authorization filtering is absent: the API enforces wholesale visibility, client filters are presentation only.
- [ ] Each unit's gates were actually run, with the observed result recorded.
- [ ] Rollback boundary names the exact files removable without reverting unrelated work.
- [ ] Files outside the plan are untouched after every commit.
- [ ] UI copy in Ecuadorian Spanish; identifiers, comments-in-code and commit messages follow `create-commit`.

## Decision Gates

| Condition | Action |
| --- | --- |
| One behavior spread across several files | One commit. |
| Several independent behaviors | One commit per behavior, ordered by rule 3. |
| A refactor is required before the feature compiles | `refactor` unit first, behavior unit second. Neither is optional. |
| Docs and code change together, documenting one unit | Keep docs in that unit. Split docs out only when they describe two or more units. |
| A unit grows past about 400 authored changed lines | Re-slice by behavior. Never reach the budget by deleting comments, docs or tests, or by compressing code. |
| A later unit is needed for a gate to pass | Merge the units that must land together. |
| Unrelated pre-existing work sits in the tree | Leave it out of the plan and out of staging; report it. |

## Execution Steps

1. Inventory the change: `git status --short` and `git diff --stat`. Separate planned work from pre-existing unrelated work.
2. Name the units and attach exact paths to each one.
3. Order them by dependency using rule 3.
4. For each unit: stage its paths only, then run the four gates on that state.
5. Draft the message per unit following `create-commit` (see its `references/commit-types.md` and `references/examples.md`).
6. Show the plan and the messages, then HARD STOP with "¿Ejecuto este plan de commits? (sí/no)".
7. Commit with double `-m`, then re-run `git status --short` and confirm nothing outside the plan moved.
8. Report what remains uncommitted and why.

## Output Contract

Before the first `git commit`:

1. A table with `order | unit | paths | gates result`.
2. One code block per unit holding the complete message.
3. The list of files that must remain untouched.
4. The question "¿Ejecuto este plan de commits? (sí/no)", then stop.

## References

- `.opencode/skills/create-commit/SKILL.md` — message format, commit types, squash merge and breaking-change detection. Mandatory before drafting any message.
- `.opencode/skills/create-commit/references/commit-types.md` — type and scope selection (`add` for intermediate commits).
- `.opencode/skills/create-commit/references/examples.md` — nominal phrases and common errors.
