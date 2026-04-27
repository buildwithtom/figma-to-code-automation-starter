#!/usr/bin/env node
/**
 * verify.js — numeric verification of rendered component vs Figma source
 *
 * Usage: node scripts/verify.js <component-name> [--verbose]
 *
 * Loads .figma-cache/<nodeId>.json (looked up via components/<name>/meta.json),
 * renders the component's stories.html in headless Chromium, walks the DOM,
 * and compares computed CSS against Figma-declared values for every element
 * that carries a data-figma-node attribute.
 *
 * Exit code:
 *   0 — all properties match within tolerance
 *   1 — one or more mismatches
 *   2 — setup error (missing cache, component, or meta.json)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const CACHE_DIR = path.join(ROOT, '.figma-cache');
const COMPONENTS_DIR = path.join(ROOT, 'components');

const TOLERANCE_PX = 0.5;

const args = process.argv.slice(2);
const componentName = args.find(a => !a.startsWith('--'));
const verbose = args.includes('--verbose');

if (!componentName) {
  console.error('Usage: node scripts/verify.js <component-name> [--verbose]');
  process.exit(2);
}

function loadMeta(name) {
  const metaPath = path.join(COMPONENTS_DIR, name, 'meta.json');
  if (!fs.existsSync(metaPath)) {
    console.error(`✗ Missing ${metaPath}`);
    console.error(`  Every component needs a meta.json with { "nodeId": "...", "frameWidth": 1280 }`);
    process.exit(2);
  }
  return JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
}

function loadFigmaCache(nodeId) {
  const cachePath = path.join(CACHE_DIR, `${nodeId}.json`);
  if (!fs.existsSync(cachePath)) {
    console.error(`✗ Missing Figma cache: ${cachePath}`);
    console.error(`  Run the port-component workflow to populate it.`);
    process.exit(2);
  }
  return JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
}

/**
 * Walk the Figma node tree and build a map of { nodeId → expectedStyles }.
 * Only includes nodes that will be rendered (visible, non-auto-layout scaffolding).
 */
function buildFigmaExpectations(figmaData) {
  const expectations = {};
  const globalVars = figmaData.globalVars || {};
  const styles = globalVars.styles || {};

  function walk(node) {
    if (!node) return;
    const expected = {};

    // Layout: padding, gap, flex direction, alignment
    if (node.layout && styles[node.layout]) {
      const layout = styles[node.layout];
      if (layout.padding) {
        expected['padding-top'] = pxNum(layout.padding.top);
        expected['padding-right'] = pxNum(layout.padding.right);
        expected['padding-bottom'] = pxNum(layout.padding.bottom);
        expected['padding-left'] = pxNum(layout.padding.left);
      }
      if (typeof layout.gap === 'number') expected['gap'] = pxNum(layout.gap);
      if (layout.mode === 'row') expected['flex-direction'] = 'row';
      if (layout.mode === 'column') expected['flex-direction'] = 'column';
      if (layout.justifyContent) expected['justify-content'] = layout.justifyContent;
      if (layout.alignItems) expected['align-items'] = layout.alignItems;
    }

    // Fill: background-color or background-image
    if (node.fills && styles[node.fills]) {
      const fills = styles[node.fills];
      if (Array.isArray(fills) && fills[0]?.type === 'SOLID') {
        expected['background-color'] = normalizeColor(fills[0].color);
      }
    }

    // Stroke: border-color, border-width
    if (node.strokes && styles[node.strokes]) {
      const strokes = styles[node.strokes];
      if (strokes.color) expected['border-color'] = normalizeColor(strokes.color);
      if (typeof strokes.weight === 'number') expected['border-width'] = pxNum(strokes.weight);
    }

    // Text
    if (node.text && styles[node.text]) {
      const text = styles[node.text];
      if (text.fontFamily) expected['font-family'] = text.fontFamily;
      if (typeof text.fontSize === 'number') expected['font-size'] = pxNum(text.fontSize);
      if (typeof text.fontWeight === 'number') expected['font-weight'] = String(text.fontWeight);
      if (typeof text.lineHeight === 'number') expected['line-height'] = pxNum(text.lineHeight);
      if (typeof text.letterSpacing === 'number') expected['letter-spacing'] = pxNum(text.letterSpacing);
      if (text.textColor) expected['color'] = normalizeColor(text.textColor);
    }

    // Corner radius
    if (typeof node.cornerRadius === 'number') {
      expected['border-top-left-radius'] = pxNum(node.cornerRadius);
      expected['border-top-right-radius'] = pxNum(node.cornerRadius);
      expected['border-bottom-left-radius'] = pxNum(node.cornerRadius);
      expected['border-bottom-right-radius'] = pxNum(node.cornerRadius);
    }

    // Explicit dimensions (only for fixed-sized nodes)
    if (node.sizing === 'fixed') {
      if (typeof node.width === 'number') expected['width'] = pxNum(node.width);
      if (typeof node.height === 'number') expected['height'] = pxNum(node.height);
    }

    if (Object.keys(expected).length > 0) {
      expectations[node.id] = { name: node.name, expected };
    }

    if (node.children) node.children.forEach(walk);
  }

  walk(figmaData.nodes ? Object.values(figmaData.nodes)[0]?.document : figmaData.document);
  return expectations;
}

function pxNum(value) {
  return Math.round(value * 100) / 100;
}

function normalizeColor(color) {
  // Figma gives {r, g, b, a} in 0-1 range; browsers give rgb() or rgba()
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  const a = color.a ?? 1;
  return a === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a})`;
}

function parsePx(cssValue) {
  if (!cssValue) return null;
  const match = String(cssValue).match(/^(-?[\d.]+)px$/);
  return match ? parseFloat(match[1]) : null;
}

function compareValues(property, expected, actual) {
  // Length properties — tolerance-based
  const lengthProps = [
    'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'gap', 'row-gap', 'column-gap',
    'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height',
    'font-size', 'line-height', 'letter-spacing',
    'border-width', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
    'border-top-left-radius', 'border-top-right-radius',
    'border-bottom-left-radius', 'border-bottom-right-radius',
  ];

  if (lengthProps.includes(property)) {
    const actualPx = parsePx(actual);
    if (actualPx === null) return { match: false, reason: `cannot parse "${actual}" as px` };
    if (Math.abs(expected - actualPx) <= TOLERANCE_PX) return { match: true };
    return { match: false, reason: `${expected}px expected, ${actualPx}px actual (Δ ${(actualPx - expected).toFixed(2)}px)` };
  }

  // Exact match for everything else
  if (String(expected).toLowerCase() === String(actual).toLowerCase()) return { match: true };
  return { match: false, reason: `"${expected}" expected, "${actual}" actual` };
}

async function main() {
  const meta = loadMeta(componentName);
  const figmaData = loadFigmaCache(meta.nodeId);
  const expectations = buildFigmaExpectations(figmaData);

  if (Object.keys(expectations).length === 0) {
    console.error(`✗ No expectations built from Figma cache for ${meta.nodeId}`);
    console.error(`  The cache may be malformed. Try re-fetching with --fresh.`);
    process.exit(2);
  }

  if (verbose) {
    console.log(`Loaded ${Object.keys(expectations).length} Figma nodes with style expectations`);
  }

  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: meta.frameWidth || 1280, height: 900, deviceScaleFactor: 2 });

  const storiesUrl = `http://localhost:3001/components/${componentName}/${componentName}.stories.html`;
  try {
    await page.goto(storiesUrl, { waitUntil: 'networkidle0', timeout: 10000 });
  } catch (e) {
    console.error(`✗ Could not load ${storiesUrl}`);
    console.error(`  Is the dev server running? Try: npm run dev`);
    await browser.close();
    process.exit(2);
  }

  // Walk rendered DOM, find elements with data-figma-node, compare
  const mismatches = [];
  let totalChecks = 0;

  for (const [nodeId, { name, expected }] of Object.entries(expectations)) {
    const selector = `[data-figma-node="${nodeId}"]`;
    const handle = await page.$(selector);
    if (!handle) {
      if (verbose) console.log(`  (skipped) No DOM element for Figma node ${nodeId} (${name})`);
      continue;
    }

    const actualStyles = await page.evaluate((sel, props) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = getComputedStyle(el);
      const result = {};
      for (const p of props) result[p] = cs.getPropertyValue(p);
      return result;
    }, selector, Object.keys(expected));

    for (const [prop, expectedValue] of Object.entries(expected)) {
      totalChecks++;
      const actualValue = actualStyles[prop];
      const { match, reason } = compareValues(prop, expectedValue, actualValue);
      if (!match) {
        mismatches.push({ nodeId, name, prop, expected: expectedValue, actual: actualValue, reason });
      } else if (verbose) {
        console.log(`  ✓ ${name} (${nodeId}) · ${prop}: ${actualValue}`);
      }
    }
  }

  await browser.close();

  // Report
  console.log('');
  console.log(`Component: ${componentName}`);
  console.log(`Checks: ${totalChecks}`);
  console.log(`Mismatches: ${mismatches.length}`);
  console.log('');

  if (mismatches.length === 0) {
    console.log('✓ All properties match within tolerance.');
    process.exit(0);
  }

  console.log('Mismatch table:');
  console.log('─'.repeat(100));
  console.log(['Element', 'Property', 'Detail'].map(s => s.padEnd(30)).join(''));
  console.log('─'.repeat(100));
  for (const m of mismatches) {
    const row = [`${m.name} (${m.nodeId})`, m.prop, m.reason];
    console.log(row.map(s => String(s).padEnd(30).slice(0, 30)).join(''));
  }
  console.log('─'.repeat(100));
  process.exit(1);
}

main().catch(err => {
  console.error('Unexpected error:', err);
  process.exit(2);
});
