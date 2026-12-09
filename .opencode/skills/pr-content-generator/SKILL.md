---
name: pr-content-generator
description: "Trigger: PR content, contenido PR, PR description, descripción PR, pull request, generar contenido PR, generar descripción PR. Generate PR content from commit analysis following project template. Output ALWAYS in Spanish."
license: Apache-2.0
metadata:
  author: "theasintota"
  version: "1.0"
---

# PR Content Generator

## Critical Output Rule

**ALL PR content (title, description, body, checklists, and commit messages) MUST be written in Spanish (neutral/professional).** This is non-negotiable. Regardless of the language used in this skill documentation, the actual PR output must always be in Spanish.

## Activation Contract

Apply this skill when:
- User asks to generate content or description for a Pull Request
- User requests PR body
- User mentions terms like: "generate PR", "PR description", "pull request content", "generar PR", "descripción PR", "contenido para pull request"
- Preparing a PR and need to document changes

**Number of commits doesn't matter**: from a single commit to multiple commits in the branch. The skill analyzes complete messages to synthesize content.

DO NOT apply this skill for:
- Reviewing or approving existing PR content
- Creating the PR on GitHub/GitLab (only generates content)
- Analyzing code or file diffs
- Generating commit messages (use `create-commit` for that)

## Hard Rules

1. **Based ONLY on commit messages**: don't read code, diffs, or files. All content is inferred from complete messages (subject + body) of current branch commits
2. **Language and tone**: all generated content must be in neutral/professional Spanish, without regional jargon or colloquialisms
3. **Mandatory structure**: follow `.github/pull_request_template.md` exactly, without adding or removing sections
4. **Minimalism**: describe only what changed, without unnecessary context or extensive explanations
5. **Automatic detection**: identify from keywords in messages: migrations, dependencies, environment variables, breaking changes
6. **No placeholders**: don't leave HTML comments (`<!-- -->`) or text to complete. Everything must be ready to copy-paste
7. **Synthesis, not list**: don't list commits individually. Synthesize messages into a coherent and professional description
8. **Plain text output**: PR content is always delivered within a fenced code block (` ```markdown ... ``` `), never as rendered markdown in chat. This preserves format when copy-pasting to GitHub, especially checkboxes (`- [ ]` and `- [x]`)

## Decision Gates

| Pattern in Commit Messages | Type Classification |
|----------------------------|---------------------|
| Prefix `feat:` or mentions new endpoints/functionality | `feat`: New functionality |
| Prefix `fix:` or mentions bug/error fixes | `fix`: Bug fix |
| Prefix `perf:` or mentions optimization/performance | `perf`: Performance improvement |
| Prefix `refactor:`/`chore:` or mentions reorganization/maintenance | `refactor` / `chore` |
| Prefix `docs:` or mentions documentation changes | `docs` |
| Mentions "breaking", "incompatible", "deprecated" or API contract changes | Mark **BREAKING CHANGE** |

| Keywords in Messages | Required Action |
|----------------------|-----------------|
| "migración", "alembic", "schema", "tabla" | Mark: requires database migration |
| "dependencia", "poetry", "pip install", "requirements", "pyproject" | Mark: requires package updates |
| "variable de entorno", "env", "configuración", "settings" | Mark: requires environment variables (specify which ones) |
| No keywords detected | Mark: no additional action required |

## Execution Steps

### Step 1: Get branch information

Run these commands to get context:

```bash
# Current branch name
git branch --show-current

# List of commits from this branch (excluding commits from merged branches)
git log main..HEAD --first-parent --pretty=format:"%h|%s|%b"
# If 'main' doesn't exist, use default branch (master, develop, etc.)
```

**Note about `--first-parent`**: this flag ensures only current branch's own commits are read, excluding commits that came from other branches via merge. This avoids including implementations from other iterations that aren't part of current work.

### Step 2: Analyze commit messages

Process complete messages (subject + body) to:

1. **Classify change type**: identify predominant prefix or nature of changes
2. **Detect required actions**: search for keywords (migrations, dependencies, env vars, breaking changes)
3. **Synthesize description**: convert messages into coherent description in professional Spanish
4. **Extract testing information**: identify endpoints, parameters, or steps mentioned in commits

### Step 3: Generate PR content

Complete each section of `.github/pull_request_template.md`:

**Purpose and Context:**
- Explain WHAT it does and WHY with necessary detail
- Based on commit message synthesis
- Neutral and professional tone
- Use as many lines as needed to cover relevant information, without being excessively extensive but without omitting useful context

**Change Type:**
- Check appropriate boxes according to Step 2 analysis
- There may be multiple types if PR includes different changes

**How to test it (Optional):**
- Extract endpoints, parameters, or steps mentioned in commits
- If there's insufficient information, omit this section (don't leave placeholders)

**Required Actions for Team:**
- Check according to detected keywords
- Specify exact environment variable names if applicable
- If no actions, check "Ninguna"

**Verification Checklist:**
- Include all template items
- Team will mark them manually when reviewing

### Step 4: Generate commit command for squash merge

Based on branch commit analysis, generate the commit command that will merge PR changes.

**Fully delegate writing rules to `create-commit` skill**: read the skill before generating the message and apply all its rules (nominal phrase, lowercase, no final period, maximum 72 characters, backticks, scope, continuous paragraphs, Spanish language, double `-m`, etc.).

**Note about allowed types**: in PR squash merge context, commit type is chosen according to predominant nature of change. If change is functional (new capability, bug fix, performance improvement), use `feat`, `fix`, or `perf`. If predominant change is of another nature (refactoring, maintenance, documentation, etc.), use appropriate type (`refactor`, `chore`, `docs`, etc.). If change includes breaking changes (endpoint changes, field deletions, parameter renames), use `!` marker and `BREAKING CHANGE:` footer according to `create-commit` skill rules.

**Flow example:**
1. Read `create-commit` skill
2. Determine type according to predominant nature of change (`feat`, `fix`, `perf`, `refactor`, `chore`, etc.)
3. Identify scope (dominant functional module)
4. Draft description and body following all rules
5. Build command with double `-m` and single quotes

### Step 5: Return result

Deliver in this order:
1. **PR content**: complete markdown within a **fenced code block** (` ```markdown ... ``` `) so it's copyable plain text. Don't render it as markdown in chat; it must go within code block so checkboxes and format are preserved correctly when copy-pasting to GitHub
2. **Commit command**: `git commit` command for squash merge, in a separate code block

Don't add additional explanations outside these two elements.

## Output Contract

When applying this skill:
1. Return PR content **within a fenced code block** (` ```markdown ... ``` `), never as rendered markdown in chat. This ensures plain text is preserved correctly when copy-pasting to GitHub, including checkboxes
2. All sections completed (no placeholder comments)
3. Boxes marked appropriately as plain text: `- [x]` (checked) or `- [ ]` (unchecked) — exact format with hyphen, space, bracket, content, bracket
4. Clear and concise descriptions in neutral/professional Spanish
5. Based ONLY on commit message information
6. Ready to copy-paste directly to PR from code block
7. **Include commit command for squash merge** at the end, in its own code block. **Delegate all rules to `create-commit` skill**: read it and apply all its writing rules (nominal phrase, lowercase, no final period, maximum 72 characters, backticks, dominant functional module scope, continuous paragraphs, double `-m`, single quotes, Spanish language). Commit type is chosen according to predominant nature of change: `feat`/`fix`/`perf` for functional changes, or appropriate type (`refactor`, `chore`, `docs`, etc.) for other changes. If there are breaking changes, apply `!` marker and `BREAKING CHANGE:` footer according to skill rules
