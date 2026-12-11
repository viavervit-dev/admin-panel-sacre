---
name: create-commit
description: "Use when creating or rewriting a commit message. Not for git log, tags, or releases."
license: Apache-2.0
metadata:
  author: "theasintota"
  version: "2.2"
---

## Activation Contract

Apply when creating, rewriting, or editing commits (intermediate or squash merge). NOT for git log, tags, or releases.

**Split first.** The plan always wins over the message. If the staged set — or the change about to be staged — spans more than one deliverable work unit, do not draft a message yet: apply `plan-commits` at `.opencode/skills/plan-commits/SKILL.md` to fix boundaries and order, then return here per unit. A message cannot repair a bad boundary.

## Critical Output Rule

**ALL commit messages (subject, body, and footers) MUST be written in Spanish.** This is non-negotiable. Regardless of the language used in this skill documentation, the actual commit output must always be in Spanish following nominal phrase structure.

## El mensaje es entrada de un pipeline

Todo commit, sin importar su prefijo, es leído por `pr-content-generator`, que construye la PR **solo** con los mensajes: lo que no está escrito, no existe. Además, los tipos publicados (`feat`/`fix`/`perf` y `BREAKING CHANGE`) aparecen textualmente en las notas de release de `semantic-release` (subject como encabezado + body completo). Obligaciones:

- **Todo commit**: el body debe contener los datos operativos que nadie puede deducir sin leer el código — comandos a ejecutar tras el pull, nombres exactos de variables de entorno afectadas, dependencias, configuraciones, qué se verificó y limitaciones conocidas.
- **Migraciones, dependencias, variables de entorno**: mencionar la keyword y el nombre exacto (p. ej. `VITE_API_URL`, `package-lock.json`): las "acciones requeridas" de la PR salen de esa detección, y si el commit no lo dice, la PR tampoco.
- **Squash `feat`/`fix`/`perf`**: subject y body son copy publicado para todo el equipo — impacto para quien usa el panel, sin rutas internas ni jerga de infraestructura. En tipos ocultos, la lista de archivos y tareas es bienvenida.
- Un mensaje vago ("varios ajustes", "fix") degrada a la vez la PR, la nota de release y el historial: escribir bien cuesta segundos; no hacerlo obliga a releer el diff completo.

El formato objetivo (prefijo, scope, 72 caracteres, minúscula inicial con excepción de siglas, sin punto final) se valida localmente con `.githooks/commit-msg`, activado por `scripts/dev-setup.sh`. Lo que el hook no puede chequear —frases nominales, español, cuerpo compacto— sigue siendo obligación de quien escribe el mensaje.

## Hard Rules

1. **Spanish nominal phrase** (never imperative): describe WHAT the change is, not what to do
2. **Lowercase at start** (except acronyms `DTO`, `API` or backticks `` `ClassName` ``)
3. **No final period** in description
4. **Maximum 72 characters** in description (counting backticks)
5. **Backticks** for: libraries, functions, classes, paths, directories, endpoints
6. **Scope** = exact functional module name (`quote_generator`), never technical layers (`routers`, `services`, `dto`). It replicates the directory name, and since code identifiers are in English, it is always ASCII: no accents or `ñ`. Mandatory in `feat`/`fix`/`perf`; optional in others
7. **`feat`/`fix`/`perf`** reserved for squash merge with functional changes; if refactoring, maintenance, or other predominates, use appropriate type even in squash merge. Intermediate commits → `add`
8. **ONLY staged changes**: run `git diff --cached` BEFORE proposing message. Ignore unstaged files. If there are relevant unstaged changes, mention it to user. If the staged diff answers more than one purpose, stop and hand off to `plan-commits` instead of drafting a message
9. **Double `-m`**: `git commit -m '<subject>' -m '<body>'` with single quotes. Never single `-m` with embedded line breaks
10. **Compact body**: one brief paragraph (2-4 sentences) or paragraph + lists. Never multiple paragraphs without list between them. Don't list technical layers; organize around what the change achieves. Don't insert line breaks mid-sentence. El body también alimenta a `pr-content-generator`: ver "El mensaje es entrada de un pipeline"
11. **HARD STOP**: show complete message and ask "¿Ejecuto este commit?" BEFORE executing. Never execute without explicit user confirmation

## Execution Steps

1. **Analyze staged changes**: run `git diff --cached` and review COMPLETE diff. **NEVER** truncate with `head`, `tail`, `wc -l`, `sed`, `awk` or pipes that limit output. If diff is very large, process by individual files without truncating each one. Review all affected DTOs completely (input and output), not just first fields.

2. **Classify internally by layers** (analysis tool, DO NOT dump in body): Models, DTOs, Services, Repositories, Routers/Controllers, Constants, Others. Body must be coherent narrative organized around what the change achieves (functionality, affected endpoints, migration), not technical layers.

3. **Evaluate breaking changes**: look for signals in diff (deletion/renaming/type change in DTO fields, deletion/route/method change of endpoints, change in required parameters, deletion of public methods or signature change). If you detect any: add `!` after type/scope in subject and add footer `BREAKING CHANGE:` with introductory paragraph and migration steps. See [references/breaking-changes.md](references/breaking-changes.md).

4. **Draft message**: type according to change nature (see [references/commit-types.md](references/commit-types.md)), functional module scope, Spanish nominal description, body if complex. See examples in [references/examples.md](references/examples.md).

5. **Confirm with HARD STOP**: show complete message to user in code block, ask "¿Ejecuto este commit? (sí/no)" and wait for explicit confirmation. If changes requested, modify and show again. Only then execute `git commit`.

## Squash Merge

When preparing squash merge, analyze **final state** of API with `git diff <base-commit> HEAD`, NOT individual commits from branch. Intermediate changes may invalidate, transform, or contradict each other. Document breaking changes based EXCLUSIVELY on that final diff. See [references/breaking-changes.md](references/breaking-changes.md).

## Output Contract

Before executing `git commit`:
1. Show complete message in code block (subject + body if applicable + footer if applicable)
2. Ask "¿Ejecuto este commit? (sí/no)" and **STOP**
3. DO NOT execute, DO NOT continue, DO NOT assume confirmation
4. Execute only after explicit user response

## References

- [references/commit-types.md](references/commit-types.md) — Commit types, scope, when to use each one, examples.
- [references/breaking-changes.md](references/breaking-changes.md) — Detection, documentation, squash merge analysis with examples.
- [references/examples.md](references/examples.md) — Nominal phrases, common errors, real project examples.
