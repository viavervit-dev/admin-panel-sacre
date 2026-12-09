# Modern Web Guidance — Full Workflow Reference

Detailed instructions for the Modern Web Guidance CLI wrapper. The compact SKILL.md references this file for edge cases and advanced usage.

## Using npx / pnpx

- **Runner selection**: Prefer `pnpx` over `npx` if `pnpm` is available (`pnpx` doesn't use `-y`). On Windows, use `npx.cmd`.
- **Permissions**: When requesting tool permissions, allowlist `npx -y modern-web-guidance@latest *` specifically — never bare `npx *` or `pnpx *`.
- **Sandboxes & network**: Requires outbound network access. In sandboxed or approval-gated environments, proactively request approval/allowlist with network access BEFORE first execution to avoid timeouts.
- **Cache**: Set `NPM_CONFIG_CACHE=/tmp/npm-cache` if `~/.npm` is read-only.
- **Offline fallback**: If command hangs due to being offline, retry with `npx --offline …`.

## Framework Adaptation Rules

Guides use vanilla HTML/CSS/JS. Adapt them to your framework without dropping the modern feature:

### Types (TypeScript/React)
Spread/cast newly shipped HTML attributes rather than removing them or merging `@types/react`:
```ts
{...({ popover: 'hint', interestfor: id, commandfor: id, switch: '' } as any)}
[attr.*]
```

### SSR & Bundlers
- Guard `window`/`HTMLElement` in SSR contexts.
- Load polyfills via bare `import('<pkg>')` in client effects.
- Set Vite `build.target: 'esnext'` for top-level `await`.
- Never copy files from `node_modules` into your source.

### DOM, IDs & CSS
- Call `showModal()`/`moveBefore()` via refs on non-VDOM-managed nodes.
- Generate per-instance IDs/`anchor-name`s with `useId()` or equivalent.
- Keep `:root` and `@starting-style` top-level/unscoped in CSS.

## Browser Support & Fallbacks

### Default Behavior
All guides assume **Baseline Widely available** features are safe to use without fallbacks. For features not Baseline widely available, you MUST follow the guide's fallback recommendations unless user specified a custom browser support policy.

### Custom Policies
If user defines explicit browser support requirements, use guide's compatibility data to determine if a fallback can be ignored:
- For `Baseline YYYY` targets, a feature satisfies the target if its "Baseline since" date is `<= YYYY`.
- Examples: *"Don't implement feature fallbacks"*, *"Safari 17.4+"*, *"Never implement polyfills; use a lightweight custom fallback or redesign"*, *"Allow Newly Available features if feature-detected with graceful degradation"*.

### Reactive Policy Discovery
Suggest documenting a policy in `AGENTS.md` or equivalent (e.g., `**Browser Support:** Allow Newly Available features, but only adopt custom fallback code that adds <= 20 lines and no external dependencies`) when:
- Developer targets a restricted runtime (Electron/Tauri).
- Developer excludes specific browsers.
- There's doubt about polyfill size/complexity.
- Developer asks if a feature is safe without fallbacks.

## Query Construction Guide

### Good Queries
- `"light dismiss dialog"` — specific capability
- `"responsive data table"` — clear UI pattern
- `"confirmation modal"` — named UI primitive
- `"date picker input"` — concrete component
- `"scroll-driven animation"` — platform feature

### Bad Queries
- `"dialog"` — too terse, ambiguous
- `"responsive table dark mode"` — compound, split into two searches
- `"close React settings modal on outside click"` — contains framework/app noise
- `"confirm destructive action"` — domain intent, not UI primitive (use `"confirmation dialog"` instead)

## Available CLI Commands

| Command | Purpose |
|---------|---------|
| `npx -y modern-web-guidance@latest search "<query>"` | Semantic search across 277 modern web guides |
| `npx -y modern-web-guidance@latest retrieve "<id>"` | Fetch full guide content by ID (comma-separated for multiple) |
| `npx -y modern-web-guidance@latest legacy-scan <path> --json` | Scan codebase for legacy patterns (~20% of corpus) |
| `npx -y modern-web-guidance@latest list` | List all available guides (use sparingly, for broad audits) |
| `npx -y modern-web-guidance@latest set-allow-origin-trials` | Enable Origin Trial API guides in `.mwgrc` |
| `npx -y modern-web-guidance@latest set-allow-volatile-features` | Enable volatile single-engine feature guides |

## Guide Categories (277 features, 209 use cases)

- **UX**: View Transitions, entry/exit animations, parallax scroll, CSS `scrollbar-color`
- **CSS Layout**: Container queries, `subgrid`, modern color spaces (`oklch`), text-wrap tuning, line-height trimming
- **Performance**: Instant preloading, INP diagnostics, `scheduler.yield`
- **Forms & UI**: Anchor Positioning, Popover API, dialogs, `:user-invalid` validation, auto-sizing fields
- **Accessibility**: Screen reader/keyboard operability, content navigation, discoverability
- **Built-in AI**: Native translation, summarization, language detection APIs
- **Security**: Passkeys, HTML sanitization
