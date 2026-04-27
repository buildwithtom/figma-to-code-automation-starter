# Figma-to-Code Automation Starter

A Drupal/Twig starter kit for AI-assisted Figma-to-code workflows. Adapts to other stacks with minor changes.

For background, principles, and the full project report, see [docs/figma-to-code-automation-report.md](./docs/figma-to-code-automation-report.md).

---

## Prerequisites

- **Node.js 18 or later** — check with `node --version`
- **A Figma account** with access to the file you'll port from
- **An AI coding agent** installed:
  - [Claude Code](https://claude.com/code) — recommended, best support
  - [Cursor](https://cursor.com) — works with manual skill setup
  - [Antigravity](https://antigravity.google) — works with adjustments

---

## Setup

### 1. Create your project from this template

Click the green **Use this template** button at the top of this repo. Choose a name and create the new repo. Then clone it locally.

### 2. Generate a Figma personal access token

1. Open Figma in your browser and log in
2. Click your profile picture (top-left) → **Settings**
3. Go to the **Security** tab
4. Scroll to **Personal access tokens**
5. Click **Generate new token**
6. Name it (e.g., `figma-to-code-mcp`)
7. Set scopes — at minimum: `file_content:read`, `file_variables:read`, `current_user:read`
8. Click **Generate token**
9. Copy the token immediately and save it somewhere secure — Figma only shows it once

The token works like a password. Don't paste it into chats, commits, or shared documents.

### 3. Configure Figma access in this repo

```bash
cp .mcp.example.json .mcp.json
```

Open `.mcp.json` and replace `REPLACE_WITH_YOUR_FIGMA_PERSONAL_ACCESS_TOKEN` with your actual token.

`.mcp.json` is gitignored, so the token won't be committed.

### 4. Install dependencies

```bash
npm install
```

### 5. Initialize the project

```bash
npm run init
```

You'll be asked for:
- Project name
- Figma file URL (or just the file key)
- Primary brand color
- Base font family
- Dev server port

These get saved to `.claude/project.json` and used as project context.

### 6. Start your AI agent in this directory

For Claude Code:
```bash
claude
```

For Cursor or Antigravity, open this folder in the app.

---

## Generate design tokens

This runs once per project. It reads your Figma file's published variables and writes `tokens.css`.

In your AI agent, paste the contents of:

```
prompts/01-bootstrap-tokens.md
```

The agent will:
1. Fetch your Figma file's variables and styles
2. Propose a token tree (colors, typography, spacing, etc.)
3. Wait for your approval
4. Write `tokens.css` and update `TOKENS_CHANGELOG.md`

Review the proposal before approving. Look for duplicate values, missing scale steps, and inconsistent naming.

---

## Port a component

Repeat this for each component you want to convert.

### 1. Get the Figma node URL

In Figma, right-click the component frame → **Copy link to selection**.

### 2. Run the port prompt

In your AI agent, paste the contents of:

```
prompts/02-port-component.md
```

Fill in:
- **Node URL** — the link you just copied
- **Component name** — kebab-case (e.g., `button`, `card`, `nav-item`)
- **Classification** — `primitive`, `composition`, or `layout`

### 3. Wait for the agent to finish

It will:
1. Fetch the component data (or use cached data)
2. Generate component files in `components/<n>/`
3. Run `npm run verify <n>` to compare rendered CSS against Figma
4. Iterate until verification passes
5. Run `npm run snapshot <n>` to capture visual baselines

This usually takes 5-10 minutes per component.

### 4. Review the output

Start the dev server:
```bash
npm run dev
```

Open `http://localhost:3001/components/<n>/<n>.stories.html` and compare to Figma.

If something's off, use `prompts/03-fix-component.md` for targeted corrections.

### 5. Commit

```bash
git add components/<n>/ tokens.css TOKENS_CHANGELOG.md snapshots/<n>/
git commit -m "Port <n> component"
```

---

## Other commands

```bash
npm run dev                          # Start preview server (default: port 3001)
npm run verify <component>           # Run verification only
npm run snapshot <component>         # Run snapshot test only
npm run snapshot -- <c> --update     # Update visual baseline (after intentional design changes)
npm run cache:list                   # See what's cached
npm run cache:clear                  # Clear all cached Figma responses
npm run cache:clear <nodeId>         # Clear one cached response
```

---

## Troubleshooting

**`403 Forbidden` from Figma** — Your token doesn't have access to that file. Check the file is owned by or shared with your token's account.

**`429 Too Many Requests`** — You hit Figma's rate limit. Wait a few minutes. Cached responses (24h) avoid this on repeat reads.

**Agent ignores the skill file** — Restart the agent in the project directory. For Cursor users: ensure skill content is in `.cursorrules`.

**Verify keeps failing** — Read the mismatch table the agent shows you. Each row tells you which property is wrong and by how much. Fix the CSS, re-run, repeat.

**Snapshot fails after token edit** — The change probably affected this component visually. If intentional, run `npm run snapshot -- <component> --update` to refresh the baseline.

---

## More

- [docs/figma-to-code-automation-report.md](./docs/figma-to-code-automation-report.md) — Full project report
- [docs/how-this-was-built.md](./docs/how-this-was-built.md) — Customization for other stacks
- `.claude/skills/figma-to-drupal/SKILL.md` — Workflow rules the AI agent follows

---

## Maintainer

Tom Jose — tom.codeworks@gmail.com
