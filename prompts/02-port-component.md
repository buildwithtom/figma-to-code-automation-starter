# Prompt 02 — Port a component

The prompt you'll use 95% of the time. All workflow details live in the `figma-to-drupal` skill; this is a thin invocation.

---

## Paste this to Claude

> Port this Figma node per the `figma-to-drupal` skill, phase 1.
>
> **Node**: [PASTE NODE URL]
> **Component name** (kebab-case): [e.g. `card`]
> **Classification hint** (if known): [primitive | composition | layout]
>
> Follow the seven-step workflow. Report at the end:
>
> - New tokens added to `tokens.css` and `TOKENS_CHANGELOG.md`.
> - `npm run verify` output (must pass).
> - `npm run snapshot` output (baseline written on first run, diff on subsequent).
> - Any design-intent questions you had to pause on.
>
> Do not declare done until `verify` exits 0.

---

## Optional modifiers

Add any of these to the prompt as needed:

- **`--fresh`** — force re-fetch of Figma data, ignoring cache.
- **"Skip snapshot"** — when you know the design is in flux and don't want a baseline yet.
- **"Use [existing-component] as the closest style precedent"** — when multiple components are already ported and you want a specific one as the style reference.

---

### Quick mode (skip snapshot, verify once)

Use for simple components or tight deadlines. Verify runs once but doesn't iterate.

Add to your prompt:

> Flags: --quick

---

### No-verify mode (skip all verification)

Emergency use only. Skips both verify and snapshot. Adds a `<!-- TODO: verify -->` comment to the Twig file so the debt is visible.

Add to your prompt:

> Flags: --no-verify

---

## When this prompt isn't the right fit

- Fixing something on an already-ported component → use `03-fix-component.md`.
- Re-verifying everything after a token change → use `04-verify-all.md`.
- Bootstrapping the design system → use `01-bootstrap-tokens.md`.
