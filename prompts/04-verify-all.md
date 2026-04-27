# Prompt 04 — Verify all components

Runs verification across every component to catch drift. Use after token changes, before releases, or on a scheduled basis.

---

## Paste this to Claude

> Run phase 3 verification per the `figma-to-drupal` skill.
>
> For every directory in `components/`:
>
> 1. Run `npm run verify <component>`.
> 2. Run `npm run snapshot <component>` (diff-only, no baseline update).
> 3. Collect results.
>
> Report as a table:
>
> | Component | Verify | Snapshot | Notes |
>
> For every failure, tell me:
> - What property or visual area diverged.
> - Whether the likely cause is a token change, a component change, or Figma drift.
> - What you recommend (no action, targeted fix via prompt 03, or design-side discussion).
>
> Do not auto-fix anything. This prompt is a read-only audit.

---

## When to run this

- After editing `tokens.css` (token changes propagate silently).
- Before a release or demo.
- Weekly, as a hygiene check, if the project has more than a handful of components.
- After pulling changes from another contributor.

---

## Interpreting a clean run

All green doesn't mean the design is perfect — it means the code matches what Figma said last time the cache was populated. If Figma has changed since, you need to invalidate caches and re-run. Combine with `npm run cache:stale` to identify cache entries that might be lying to you.
