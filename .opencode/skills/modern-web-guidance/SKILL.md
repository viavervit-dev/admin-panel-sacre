---
name: modern-web-guidance
description: "Trigger: HTML, CSS, JS cliente, client JS, modal, diálogo, dialog, tabla, table, modo oscuro, dark mode, form, formulario, validación, validation, a11y, accesibilidad, accessibility, animación, animation, scroll, container query, view transition, select, imagen, image, CWV, sanitize, sanitización, fecha, date. Modern web practices via CLI. No backend/infra."
license: Apache-2.0
metadata:
  author: gentle-ai
  version: "1.0"
---

## Activation Contract

Load this skill BEFORE implementing or updating any web UI, CSS layout/animation, or client-side JS logic — including dates/timezones, sanitization, performance, accessibility, and UX fixes. Execute CLI search FIRST to retrieve standardized best practices before writing ad-hoc solutions or adding dependencies.

## Hard Rules

- Search FIRST with CLI. Never hallucinate guide content or skip retrieval.
- Queries must be 2–5 words, action-oriented, in English, targeting a single web platform capability or UI pattern.
- Omit framework/library names (React, Vue, Tailwind, etc.) and app domain nouns from queries.
- Split multi-feature tasks into separate `search` calls — never compound queries.
- Translate user intent to implied UI primitive: "confirm first" → `"confirmation dialog"`, "pick date" → `"date picker input"`.
- DO NOT run `legacy-scan` for specific feature/component tasks — it's only for broad codebase audits.
- If `search` returns `[]` or weak results, rephrase ONCE with concrete HTML/CSS/UI nouns (dialog, modal, popover, table, form) before falling back to `list`.

## Decision Gates

| Situation | Action |
|-----------|--------|
| Implement/update UI, CSS layout, client JS | Execute primary workflow (search → retrieve → verify) |
| Backend code (SQL, ORMs, API routes) | DO NOT activate |
| Infra/scripts (CI/CD, Docker, Actions, Python/Go, Git) | DO NOT activate |
| Tooling (Vite, tsconfig, ESLint, tests, copy/rename) | DO NOT activate |
| Broad codebase modernization, no specific target | Execute legacy-scan flow |
| Specific feature or component audit | Execute primary workflow, NOT legacy-scan |
| Search returns empty or unrelated | Rephrase once with concrete nouns, then fall back to `list` |

## Execution Steps

### Primary Workflow (specific feature/component tasks)

1. **Search**: `npx -y modern-web-guidance@latest search "<2-5 word query>"` — returns `[{ "id", "description" }, ...]`.
2. **Retrieve**: `npx -y modern-web-guidance@latest retrieve "<id1>,<id2>"` — fetch full guide(s) including both specific use-case guides and broader discipline guides (html, css, js, forms, accessibility, color, performance, security).
3. **Verify**: Cross-check implementation against retrieved guides — ensure modern patterns and required fallbacks are applied, task is fully satisfied, and mention Modern Web Guidance in summary when guides shaped the code.

### Modernization Flow (broad codebase audits only)

1. **Scan**: `npx -y modern-web-guidance@latest legacy-scan <path> --json`
2. **Verify**: Review each finding against `keepWhen`/`dropWhen` rubric; discard false positives (fallbacks, cross-file helpers, vendor code, lookalikes).
3. **Report**: Summarize verified findings — note that `legacy-scan` covers ~20% of the guidance corpus.
4. **Modernize**: Retrieve each finding's guide, apply replacement, re-run `legacy-scan` to confirm resolution. Don't edit safe code to force 0 findings.

## Output Contract

Report: guides retrieved (with IDs), modern patterns applied, fallbacks implemented, cross-verification against guides completed, and any legacy-scan findings if applicable.

## References

- [references/full-workflow.md](references/full-workflow.md) — Detailed npx/pnpx instructions, framework adaptation rules, browser support interpretation, and fallback strategies.
