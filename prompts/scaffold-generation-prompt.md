# Scaffold Generation Prompt

Use this prompt to generate the initial starter kit for a Figma-to-code automation workflow.

```md
I want to set up a Figma-to-code workflow for our team, based on a proven pattern. Build a starter kit in this empty directory.

## Tech stack
[FILL IN: e.g., "Plain HTML/CSS/Twig for Drupal" or "React + TypeScript + Tailwind" or whatever]

## What to build

Create this structure:
- `.claude/skills/figma-to-[stack]/SKILL.md` — workflow definition for AI
- `.claude/project.json` — project config (created by init script)
- `.figma-cache/` — cached Figma API responses (gitignored)
- `.mcp.example.json` — MCP config template
- `components/` — one folder per component (empty for now)
- `prompts/` — four prompts: bootstrap tokens, port component, fix component, verify all
- `scripts/` — init.js, verify.js, snapshot.js, cache.js
- `snapshots/` — visual regression baselines (gitignored)
- `tokens.css` (or tokens.ts for React) — design tokens
- `package.json`, `README.md`, `STARTING.md`, `TOKENS_CHANGELOG.md`, `.gitignore`

## Principles the skill file must encode

1. Design-intent fidelity, not literal pixel-matching
2. Tokens are a system, not a dump — two values with the same hex can still be different semantic tokens
3. Done is defined by the verification script exiting 0
4. AI never guesses — if a Figma value is unreadable or a design intent is ambiguous, stop and ask
5. Cache-first Figma reads with 24-hour TTL

## Workflow the skill defines

**Stage 1 (setup):** npm install → npm run init → configure .mcp.json → start Claude Code
**Stage 2 (tokens):** Bootstrap tokens from Figma's published variables, user approves, write tokens file
**Stage 3 (port component):** 7 steps — cache-first read, read precedent components, classify (primitive/composition/layout), reconcile tokens, write component files, verify numerically, snapshot visually
**Stage 4 (fix):** Targeted corrections using cached data
**Stage 5 (verify all):** Run verify + snapshot across every component, report drift

## Scripts required

**verify.js:** Puppeteer renders component, reads computed CSS, compares to cached Figma JSON property-by-property, exits 0 on match / 1 on mismatch (0.5px tolerance for lengths, exact for colors)

**snapshot.js:** Captures at mobile/tablet/desktop widths, diffs against baseline with pixelmatch, 0.1% threshold

**cache.js:** list, clear, stale commands for .figma-cache/

**init.js:** Interactive setup asking for project name, Figma file key, brand color, fonts; writes .claude/project.json

## Optional features

- Verification modes: --quick (verify once, no snapshot), --no-verify (emergency skip)
- Responsive navigation pattern (hamburger menu) as a documented pattern in skill
- Image optimization with sharp-cli

## Four prompts

Each prompt is a thin wrapper. The workflow lives in the skill file.

- `01-bootstrap-tokens.md` — generates tokens file from Figma published variables
- `02-port-component.md` — ports one component through the 7-step workflow
- `03-fix-component.md` — targeted fix using cached data
- `04-verify-all.md` — runs verify + snapshot across all components, reports drift

## Customize for our stack

Where I specified the tech stack above, adapt accordingly:
- File extensions and formats
- Component file structure (e.g., React: Button.tsx + Button.stories.tsx + meta.json)
- Token format (CSS custom properties vs TypeScript exports)
- Preview approach (standalone HTML vs Storybook)
- Build tooling (none vs Vite)

## Deliverables

1. Generate all files listed above
2. Include a working example component (button primitive) showing the pattern
3. Provide a README with quick-start commands
4. Provide a STARTING.md runbook with Day 1-3 timeline

Build it now. Ask me clarifying questions about stack specifics if anything's ambiguous.
```
