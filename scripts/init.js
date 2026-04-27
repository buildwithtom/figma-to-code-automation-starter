#!/usr/bin/env node
/**
 * init.js — initialize a new project from this template
 *
 * Asks for the Figma file key, project name, brand color, and fonts,
 * then writes .claude/project.json which the skill file reads at runtime.
 *
 * Run once per project. Safe to re-run — it will show current values
 * and let you overwrite.
 *
 * Usage: npm run init
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, '.claude', 'project.json');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q, def) => new Promise(r => {
  const prompt = def ? `${q} [${def}]: ` : `${q}: `;
  rl.question(prompt, a => r(a.trim() || def || ''));
});

function extractFileKey(input) {
  // Accept either a raw key like "HByocLqPuWsYoWyn1IMNhG" or a full URL.
  const urlMatch = input.match(/figma\.com\/(?:file|design)\/([a-zA-Z0-9]+)/);
  return urlMatch ? urlMatch[1] : input;
}

async function main() {
  console.log('\n📐  Figma → Drupal project init\n');

  const existing = fs.existsSync(CONFIG_PATH)
    ? JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'))
    : {};

  if (Object.keys(existing).length > 0) {
    console.log('Existing config found at .claude/project.json — press enter to keep current values.\n');
  }

  const projectName = await ask('Project name (kebab-case, e.g. acme-portal)', existing.projectName);
  const figmaInput = await ask('Figma file URL or key', existing.figmaFileKey);
  const figmaFileKey = extractFileKey(figmaInput);
  const designCanvas = await ask('Figma canvas/page name (e.g. "Design for development")', existing.designCanvas || 'Design for development');
  const brandColor = await ask('Primary brand color (hex, can change later)', existing.brandColor);
  const baseFont = await ask('Base font family', existing.fonts?.base || 'Inter');
  const accentFont = await ask('Accent font family (optional, enter to skip)', existing.fonts?.accent || '');
  const devPort = parseInt(await ask('Dev server port', existing.devPort || '3001'), 10);

  const config = {
    projectName,
    figmaFileKey,
    designCanvas,
    brandColor: brandColor || null,
    fonts: {
      base: baseFont,
      ...(accentFont ? { accent: accentFont } : {}),
    },
    frameWidths: existing.frameWidths || { mobile: 375, tablet: 768, desktop: 1280, wide: 1600 },
    devPort,
    createdAt: existing.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
  console.log(`\n✓ Wrote ${path.relative(ROOT, CONFIG_PATH)}\n`);

  // Update package.json name field to match project name
  const pkgPath = path.join(ROOT, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    if (pkg.name !== projectName) {
      pkg.name = projectName;
      fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
      console.log(`✓ Updated package.json name to "${projectName}"\n`);
    }
  }

  console.log('Next steps:');
  console.log('  1. Configure MCP servers in .mcp.json (see README)');
  console.log('  2. Run: npm install');
  console.log('  3. Run: claude   (start Claude Code in this directory)');
  console.log('  4. Paste prompts/01-bootstrap-tokens.md to generate tokens.css');
  console.log('');

  rl.close();
}

main().catch(e => {
  console.error('init failed:', e);
  process.exit(1);
});
