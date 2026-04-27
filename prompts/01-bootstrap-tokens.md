# Prompt 01 — Bootstrap design system

Use this once at project start to generate `tokens.css` from the Figma file's published variables and styles.

---

## Paste this to Claude

> Bootstrap the design system per the `figma-to-drupal` skill, phase 0.
>
> Read the Figma file's published variables and styles (file-level, no specific node). Cache to `.figma-cache/_design-system.json`. Extract all tokens, organize them into the semantic groups defined in the skill file, and propose a `tokens.css`.
>
> Before writing the file, present:
>
> 1. The proposed token tree, grouped by category, with Figma source names in trailing comments.
> 2. Any inconsistencies you found — duplicate values with different semantic roles, missing scale steps, values that don't fit a coherent system.
> 3. Questions about design intent that require my sign-off before codifying.
>
> Wait for my confirmation before writing `tokens.css`.

---

## When to use it

- First time setting up the project.
- After a major design system refresh in Figma.
- Never use it to add a single token — individual tokens get added inline during component ports (phase 1, step 4).
