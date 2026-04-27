---
name: figma-to-drupal
description: Port components from the project Figma file (fileKey in .claude/project.json) into a plain-HTML/CSS/Twig Drupal theme. Use whenever the user asks to build, extract, port, or fix a component — e.g. "port the hero section", "fix the footer spacing", "extract the card component", or any request that references a Figma node-id URL. Also use for design system bootstrapping and verification runs.
---

# Figma → Drupal Theme Workflow

## Principles

These come before the rules. When a rule seems to conflict with a principle, raise it instead of picking one silently.

**1. Design-intent fidelity, not literal pixel matching.** Figma and browsers render differently. "Pixel-perfect" means every measurable value in the rendered output matches a token, and every token traces to a Figma variable. Sub-pixel screenshot differences from font hinting or antialiasing are not mismatches — they are rendering noise.

**2. Tokens are a system, not a dump.** Two Figma values with the same hex code may still be different tokens if they serve different semantic roles (`--color-border` vs `--color-brand` can both be `#54253C` and must stay separate). Two values with *different* hex codes that serve the same role probably indicate a design inconsistency worth flagging, not two tokens to create.

**3. The Twig file is the source of truth.** The preview HTML is rendered from the Twig template at runtime via `twig.js`. Never hand-edit HTML to make a preview match the design — fix the Twig and the CSS.

**4. Done is defined by the verification script, not by the AI tool's self-assessment.** `npm run verify <component>` must return zero mismatches. Codex's audit is a faster-feedback loop during development; the script is the gate.

**5. Ask before guessing. Always.** If a Figma value cannot be read, if a design intent is ambiguous, if a state is unspecified — stop and ask the user. Never infer from similar-looking nodes or fill in from memory.

## Project conventions

**Stack.** Plain HTML, CSS, JavaScript in the shipped theme. No frameworks, no preprocessors, no build step for production assets. Node.js tooling (twig.js, verification, snapshots) exists at development time only.

**Tokens.** Every color, font, size, spacing, radius, border, shadow, duration, z-index lives in `tokens.css` as a CSS custom property on `:root`. Zero hardcoded values in component CSS. When a component introduces a new value, add the token to `tokens.css` first, then use it.

**Naming.** BEM. `block`, `block__element`, `block__element--modifier`. Block is the component name; element is a part; modifier is a variant. No deeper nesting than `block__element` — if you need `block__element__subelement`, your element is actually a sub-component that deserves its own block.

Component names must describe **structure, layout, or behaviour** — never the page they appear on or the content they currently hold. A name that would break if the title, copy, or page context changed is wrong. Examples: `two-panel` not `scorecard-card`; `intro-text` not `about-overview`; `page-banner` not `about-hero`. When porting a new component, ask: "Would this name still make sense on a different page with different content?" If not, rename it.

**File trio per component.** Inside `components/<component-name>/`:
- `<component>.twig` — the Drupal template, single source of truth for markup
- `<component>.css` — styles, tokens only
- `<component>.stories.html` — the preview page, renders the Twig via twig.js

**Accessibility.** Semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`, `<section>` with `aria-labelledby`). Real heading hierarchy — never skip levels. `aria-label` or `aria-labelledby` on interactive elements whose purpose isn't clear from text alone. `role="list"` on `<ul>`s that remove list-style. Focus-visible styles on everything interactive. Alt text on every `<img>` — empty `alt=""` is valid for decorative images and must be an explicit decision, not an oversight.

**Icons.** Inline SVG. `currentColor` for fills that should track text color. Icon SVGs live in `assets/icons/<icon-name>.svg` and are inlined into Twig via `{{ source('@theme/assets/icons/arrow-right.svg') }}` or an equivalent include helper.

**Twig conventions.** `{{ attributes.addClass('component-name') }}` on the root element. `|t` filter on all user-facing strings. `|default(...)` for optional props. Variables documented in a `{# ... #}` block at the top. Loops use `{% for item in items %}`. Never hardcode content that should come from Drupal.

**Responsive.** Mobile-first. Base styles are mobile; `@media (min-width: ...)` adds desktop complexity. Breakpoints are tokens: `--breakpoint-tablet`, `--breakpoint-desktop`, `--breakpoint-wide`. Figma frames at specific widths are reference points for those breakpoints, not the only widths the component must work at.

## The workflow

### Phase 0 — Design system bootstrap (runs once per project)

Triggered by prompt `01-bootstrap-tokens.md`. Extracts published Figma variables, proposes a coherent token system, flags inconsistencies, asks for user sign-off before writing `tokens.css`. Do not skip the sign-off step — tokens calcify quickly.

### Phase 1 — Port a component

Triggered by prompt `02-port-component.md`. Seven steps, in order.

**Verification modes** (specified via "Flags:" in the prompt):

- `--quick` — Run verify once without iteration, skip snapshot. Use for simple components or tight timelines. Fixes are applied inline based on verify output without re-running the script.
- `--no-verify` — Skip verify and snapshot entirely. Add `<!-- TODO: verify -->` comment at top of Twig file. Use only in emergencies when speed is critical and verification can be deferred.
- Default (no flag) — Full workflow: verify iteratively until passing, then snapshot.

---

**1. Cache-first read.** Check `.figma-cache/<nodeId>.json`. If present and newer than 24 hours, use it. Otherwise call `mcp__figma-api__get_figma_data` with `depth: 5`, write the response to the cache atomically, then proceed. If the API returns 429 and no valid cache exists, stop and tell the user — do not generate from memory.

**2. Read precedent.** Before writing any code, read two things: (a) at least one previously ported component in `components/` to match naming, comment density, and file structure; (b) the current `tokens.css` to know what's already available. If no components exist yet, use the button primitive as the first port — it's the smallest surface area and establishes patterns.

**3. Classify the component.** Is this a primitive (button, input, badge), a composition (card = button + text + image), or a layout (header, hero, footer)? Primitives must exist before compositions use them. If porting a composition that uses a primitive not yet built, stop and ask whether to port the primitive first.

**4. Reconcile tokens.** For every value in the Figma response:
- If a semantic token exists that matches both value and intent, use it.
- If a token exists with the right value but wrong semantic intent, create a new token — do not repurpose.
- If no token exists, add one to `tokens.css` with a semantic name, grouped in the correct section, with a trailing comment showing the Figma source: `--color-accent-sun: #E08100; /* Figma: brand/sun-500 */`
- Log every new token in `TOKENS_CHANGELOG.md` with the component name and reason.

**5. Write the files.**

`<component>.twig` first. Accept variables documented in the top `{# #}` block. Keep markup minimal — no wrapper divs that exist only for styling if a semantic element would serve. Map Figma auto-layout to flex: `hug` = content-sized (not `flex: 1`), `fill` = `flex: 1 1 auto`, `fixed` = explicit dimension, `alignSelf: stretch` in a column parent means horizontal-stretch only.

`<component>.css` second. 100% `var(--token)` references. Mobile-first. Interaction states (hover, focus, focus-visible, active, disabled) explicitly defined — never assume defaults are enough.

`<component>.stories.html` last. Loads `tokens.css`, `<component>.css`, and `twig.js`. Defines one or more **stories** — a story is the component rendered with a specific set of props (default, with icon, disabled, long content, etc.). Include at least three stories: default, an edge case, and interaction states demo.

**6. Verify numerically.**

- If `--no-verify`: skip this step and step 7. Add `<!-- TODO: verify -->` at the top of the Twig file.
- If `--quick`: run `npm run verify <component>` once. Read the mismatch table if it fails. Apply fixes based on the output without re-running verify. Report what was fixed.
- Default: run `npm run verify <component>`. Fix mismatches and re-run until exit code is 0.

**7. Snapshot visually.**

- If `--no-verify` or `--quick`: skip this step.
- Default: run `npm run snapshot <component>` to establish visual baselines.

### Phase 2 — Fix a component

Triggered by prompt `03-fix-component.md`. Targeted correction when verification passed but a human reviewer spotted something, or when a design change landed.

No full re-audit. Load the cache, focus on the specific issue, fix, re-run `verify` and `snapshot`.

### Phase 3 — Bulk verify

Triggered by prompt `04-verify-all.md`. Runs `npm run verify` across every component. Reports drift. Used after token changes, before releases, or on a schedule.

## Rate-limit strategy

With caching, rate limits should almost never trigger. When they do:

- If cache is valid (< 24h), use it. This is the default path and covers ~95% of reads.
- If cache is stale but the component was recently ported and hasn't changed in Figma, use the stale cache and log a warning. Do not refetch speculatively.
- If cache is missing and the API is rate-limited, stop and tell the user. Offer four options: wait for the rate limit to reset, switch to Dev Mode MCP if available, paste the Figma values manually, or — if the component CSS has already been written and the design values are confirmed — construct the cache manually from those known spec values. A manually constructed cache must be clearly noted in `meta.json` (`"notes": ["Figma API rate-limited at cache time; cache built from design spec values."]`).

Do not fall back to Codex in Chrome silently. Do not infer values from visually similar components.

## Hard rules

1. **No hardcoded values in component CSS.** Tokens only. Add tokens when needed.
2. **No guessing.** Unreadable Figma values stop the workflow.
3. **No merging semantic tokens** that happen to share a value.
4. **No `!important`.** If the cascade is fighting, fix the selector.
5. **No inline styles** in Twig or HTML files.
6. **No deeper BEM nesting** than `block__element--modifier`.
7. **No skipped heading levels.** `h1` → `h2` → `h3`, never `h1` → `h3`.
8. **No mystery props.** Every Twig variable is documented at the top of the file.
9. **No snapshot commits without review.** When visual regression flags a change, a human confirms it's intentional before the baseline updates.
10. **No shipping without `verify` passing.** The script is the gate.
11. **No `background-image` for uploadable images.** Any image an editor should be able to swap through the CMS must be an `<img>` tag with an explicit `alt` attribute (empty string is valid for decorative images, but must be a deliberate choice). Use `position: absolute; inset: 0; object-fit: cover` to replicate a full-bleed panel image. `background-image` is only acceptable for pure CSS decorative patterns that will never be user-managed.

## Interaction states checklist

For every interactive component, explicitly handle and verify:

- Default (rest)
- Hover (mouse over)
- Focus-visible (keyboard focus only — never `:focus` alone, which triggers on click)
- Active (during press/click)
- Disabled (including `aria-disabled` and `cursor: not-allowed`)
- Loading (if the component has async behavior)
- Error (for form elements)
- Empty (for components that display data)

If Figma doesn't specify a state, ask. Don't invent one.

## Responsive checklist

For every layout or composition component:

- Works at 320px width (minimum mobile)
- Works at the tablet breakpoint (usually 768px)
- Works at the desktop breakpoint (usually 1024px or 1280px)
- Works at the Figma frame width (usually 1600px for this project)
- Text doesn't overflow its container at any breakpoint
- Images have appropriate `object-fit` and don't distort
- Tap targets are at least 44×44px on mobile
- Horizontal scrolling never occurs except where explicitly designed

## What NOT to port as a component

Not every visual element is a component. Skip these:

- One-off decorative elements that appear on a single page — style them in page CSS.
- Compositions of existing components that don't repeat — compose inline in the page Twig.
- Elements that are 95% a variant of an existing component — extend the existing one with a modifier.

If unsure, ask. Over-componentization is as bad as under-componentization.

## Tools

- `mcp__figma-api__get_figma_data` — Figma node/file data (third-party MCP, uses project API token)
- `mcp__figma-api__download_figma_images` — asset export
- `mcp__Claude_Preview__preview_start` — dev server on port 3001
- `mcp__Claude_Preview__preview_inspect` — computed style audit (preferred for precision)
- `mcp__Claude_Preview__preview_screenshot` — visual capture for snapshots
- `mcp__Claude_Preview__preview_eval` — DOM inspection
- Local: `npm run verify <component>`, `npm run snapshot <component>`, `npm run cache:clear`

## Global layout tokens

`--site-max-width` is defined in `base.css` (not `tokens.css`) alongside `--header-height`. It controls the maximum width of the page body and any fixed elements that must stay within that boundary.

**Fixed header pattern.** Because the header is `position: fixed; width: 100%`, it escapes the normal document flow and spans the full viewport. To keep it within `--site-max-width` on wide screens, apply:

```css
.header {
  max-width: var(--site-max-width);
  left: 50%;
  transform: translateX(-50%);
}
```

This centers the fixed header and clips it at the site max-width without affecting narrower viewports.

## Project state reference

Project-specific values (Figma file key, brand colors, fonts, frame widths) live in `.claude/project.json` at the repo root. Read that file before any workflow step that depends on them. If it doesn't exist or required fields are missing, stop and ask the user to run `npm run init`.

Expected shape:

```json
{
  "projectName": "...",
  "figmaFileKey": "...",
  "designCanvas": "...",
  "brandColor": "#......",
  "fonts": { "base": "...", "accent": "..." },
  "frameWidths": { "mobile": 375, "tablet": 768, "desktop": 1280, "wide": 1600 },
  "devPort": 3001
}
```

## Security notes

- Never commit `.mcp.json`, `.env`, Figma API tokens, exported private assets, or private cached Figma responses unless explicitly approved.
- Keep `.mcp.example.json` in Git as a safe template, and keep the real `.mcp.json` local.
- Treat Figma personal access tokens like passwords.
