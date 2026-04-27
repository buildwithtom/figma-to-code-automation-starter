# Prompt 03 — Fix a component

Use when verification passed but a reviewer spotted something, or when a design change landed and the component needs updating.

---

## Paste this to Claude

> Fix `<component-name>` per the `figma-to-drupal` skill, phase 2.
>
> **Problem area**: [describe specifically — e.g. "button padding is 2px off on the right", "hover state missing on card", "new Figma design changed the shadow"]
>
> **Source of truth**:
> - If the issue is a design change: add `--fresh` to refetch from Figma.
> - Otherwise: use the cached Figma data.
>
> Focused fix, not a full re-audit:
>
> 1. Load the cache (or refetch if `--fresh`).
> 2. `preview_inspect` the affected elements only.
> 3. Fix the minimum set of things needed. Add tokens if required.
> 4. Re-run `npm run verify <component-name>` — must pass.
> 5. Re-run `npm run snapshot <component-name>` — if it fails, decide together whether to update the baseline.
>
> Report what changed, what tokens were added, and the verify/snapshot results.

---

## When to use `--update` on the snapshot baseline

Only when:
- The design change in Figma is confirmed and intentional.
- The visual diff matches what the new Figma shows.
- You have a reason documented in the commit message.

Never update a baseline just to make the test pass.
