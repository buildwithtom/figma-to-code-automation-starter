# Getting Started

This guide explains how to start using the Figma-to-Code Automation Starter for a Drupal/Twig project.

## Day 1: Setup

### 1. Clone the starter repository

```bash
git clone <repo-url>
cd figma-to-code-automation-starter
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the local MCP config

```bash
cp .mcp.example.json .mcp.json
```

Open `.mcp.json` and replace `REPLACE_WITH_YOUR_FIGMA_PERSONAL_ACCESS_TOKEN` with your actual Figma personal access token.

Do not commit `.mcp.json`.

### 4. Generate a Figma personal access token

1. Log in to Figma.
2. Open account settings.
3. Go to the Security tab.
4. Find Personal access tokens.
5. Click Generate new token.
6. Add a meaningful token name, such as `figma-to-code-mcp`.
7. Set an expiration date based on project policy.
8. Select the required scopes.
9. Generate and copy the token.
10. Store it securely and paste it only into your local `.mcp.json`.

### 5. Restart the AI coding tool

After updating `.mcp.json`, restart the AI coding tool or model session so the MCP configuration is loaded.

### 6. Initialize project config

```bash
npm run init
```

This creates `.claude/project.json` with project-level values such as project name, Figma file key, fonts, frame widths, and dev port.

## Day 2: Bootstrap tokens

Use `prompts/01-bootstrap-tokens.md`. This prompt reads the Figma design system and proposes `tokens.css`.

Review the proposed tokens before approving them.

## Day 3: Port the first component

Use `prompts/02-port-component.md`.

Start with a small primitive component such as a button.

## Common rules

- Do not guess missing Figma values.
- Do not hardcode values in component CSS.
- Use tokens from `tokens.css`.
- Keep Twig as the source of truth.
- Run verification before declaring a component complete.
