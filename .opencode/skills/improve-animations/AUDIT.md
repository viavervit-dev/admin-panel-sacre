# Animation Audit Playbook

The eight audit categories and what to look for in each — the audit-only lens on top of the craft standard. Distilled from Emil Kowalski's design engineering philosophy ([emilkowal.ski](https://emilkowal.ski/)).

**Normative values live in [../review-animations/STANDARDS.md](../review-animations/STANDARDS.md) — the canonical tables; this file adds the audit-only lens.** Never approximate a value that appears there — pull it from STANDARDS.md and copy it into findings and plans.

## 1. Purpose & frequency

Every animation must answer "why does this animate?" — spatial consistency, state indication, feedback, explanation, or preventing a jarring change. "It looks cool" on a frequently-seen element is not a purpose. Classify each animated surface against the canonical frequency table in STANDARDS.md ("Should it animate?") before judging anything else.

Hunt for: animations on keyboard-initiated actions, command palettes with open/close transitions (Raycast has none — correct), decorative motion on list items or hover states hit constantly. The strongest fix is often **delete the animation**.

## 2. Easing & duration

Apply the easing decision order, the three custom curve tokens, and the duration budgets from STANDARDS.md (Easing, Duration) — the exact cubic-beziers, the per-element table, and the named exceptions (UI under 300ms; modals, drawers, sheets, toasts, view-transition move/morph, and authored focal entrances) all live there.

**`ease-in` on UI is always a finding** — it starts slow, delaying the exact moment the user is watching. The one compliant exception is a `reverse` keyframe specifying `ease-in` (see STANDARDS.md). Built-in CSS easings are too weak for deliberate motion; plans should introduce strong custom curves (as tokens, matching repo conventions) — copy the exact values from STANDARDS.md, never retype them from memory.

Hunt for: `ease-in` anywhere, bare `ease`/`linear` on entrances (Sonner-style toasts excepted), durations > 300ms on UI elements other than modals, drawers, sheets, and toasts, tooltip delay + animation on every tooltip in a toolbar (after the first, they should be instant).

## 3. Physicality & origin

- **Never `scale(0)`** — nothing in the real world appears from nothing. Target: `scale(0.9–0.97)` + `opacity: 0`.
- **Popovers/dropdowns/tooltips scale from their trigger**, not center — the `transform-origin` snippet (Base UI pattern) lives in STANDARDS.md (Physicality). **Modals are exempt** — they appear centered; `transform-origin: center` is correct there. Do not report it.
- **Press feedback**: `transform: scale(0.97)` on `:active` with `transition: transform 120ms var(--ease-out)`. Keep it subtle (0.95–0.98) — the canonical press value, see STANDARDS.md.

Hunt for: `scale(0)`, pure-fade entrances with no initial transform, `transform-origin: center` (or none) on trigger-anchored elements, pressable elements with no press feedback.

## 4. Interruptibility

CSS **transitions** retarget from the current state mid-animation; **keyframes** restart from zero. Anything triggered rapidly or reversible mid-motion (toasts stacking, toggles, drags, expand/collapse) must use transitions or springs.

- Entry without JS: `@starting-style` (legacy fallback: a `data-mounted` attribute set in `useEffect`).
- Gesture-driven motion should use springs — they carry velocity when interrupted.
- Spring defaults live in STANDARDS.md (Springs): `{ type: "spring", duration: 0.4, bounce: 0 }`, with bounce up to 0.2 reserved for momentum-driven or physical interactions. For gesture and spring physics see `apple-design`.
- **Asymmetric timing**: deliberate phases (press, hold, destructive confirm) animate slower; the system's response snaps. Symmetric timing on press-and-release is a finding.

Hunt for: `@keyframes` on toasts/toggles/rapidly-triggered UI, gesture handlers that tween with fixed-duration keyframes, drags without velocity-based dismissal (dismiss on `Math.abs(distance)/elapsedMs > ~0.11`, not distance thresholds alone), hard stops at drag boundaries instead of rising friction.

## 5. Performance

- **Prefer `transform` and `opacity`; `blur`, `clip-path` and measured height (accordions) are the documented exceptions — each needs perf validation (see the `animation-performance` skill).** `width`/`height`/`margin`/`padding`/`top`/`left` trigger layout + paint + composite.
- **`transition: all`** animates unintended properties off-GPU — always a finding.
- **Motion `x`/`y`/`scale` shorthands before `motion` 14.2 are not hardware-accelerated** — they run on the main thread and drop frames under load. Target: upgrade to `motion` 14.2+, where they are accelerated on HTML elements; on older versions, the full transform string, `animate={{ transform: "translateX(100px)" }}`. Layout animations (`layout`, `layoutId`) still run on the main thread in every version.
- **Don't drive child transforms via a CSS variable on the parent** — it recalcs styles for all children. Set `transform` directly on the element.
- CSS (and WAAPI) beat rAF-based JS under load — use CSS for predetermined motion, JS/springs for dynamic and gesture-driven motion.
- Keep transition-time `filter: blur()` under 20px — heavy blur is expensive, especially in Safari.

Hunt for: `transition: all`, animated layout properties, Motion shorthand props on busy pages (on versions before 14.2), layout animations on busy pages, `setProperty('--x', …)` driving child transforms, rAF loops doing what CSS could.

## 6. Accessibility

Apply the canonical rules from STANDARDS.md (Accessibility): `prefers-reduced-motion` means **gentler, not zero** — remove movement (`transform`/`clip-path`/`translate`), keep opacity fades ≤200ms, never `animation-duration: 0s`; hover motion is gated behind the pointer media query (the CSS snippets live there, not here). In JS: `useReducedMotion()` and branch transform values.

Hunt for: movement with no `prefers-reduced-motion` handling, ungated `:hover` motion, reduced-motion implementations that nuke all feedback.

## 7. Cohesion & tokens

- Motion should match the product's personality — playful can be bouncier, a dashboard stays crisp. Mismatched personality across components is a finding.
- Curves and durations should live as shared tokens. Five hand-typed cubic-beziers that almost match is a consolidation finding.
- Everything-at-once group entrances where a **30–80ms stagger** belongs. Stagger is decorative — it must never block interaction. For group entrances, follow `../choreograph/SKILL.md` (one entrance per container, non-uniform delays).
- A jarring crossfade that shows two overlapping states can be masked with subtle `filter: blur(2px)` during the transition.

Hunt for: duplicated near-identical easings/durations, one bouncy component in a crisp app, list/grid entrances with no stagger, crossfades that visibly double-expose.

## 8. Missed opportunities

The additive category — places that don't animate but should:

- State changes that teleport (content swaps, layout jumps) where a brief transition would prevent a jarring change.
- Spatially-connected UI (a panel that appears from a trigger) with no motion explaining where it came from.
- Rare, high-emotion moments (first-run, success, celebration) rendered with none of the delight budget they're allowed.
- `translate` percentages (`translateY(100%)` = element's own height) and `clip-path: inset()` reveals as tools for these — no hardcoded pixel offsets.

Report at most 5–7, grounded in actual UX seams you observed — not a wishlist.
