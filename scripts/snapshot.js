#!/usr/bin/env node
/**
 * snapshot.js — visual regression baseline and diff
 *
 * Usage:
 *   node scripts/snapshot.js <component-name>              # diff against baseline
 *   node scripts/snapshot.js <component-name> --update     # update the baseline
 *
 * Captures the component at mobile (375), tablet (768), and desktop (1280) widths.
 * On first run (no baseline), saves the captures as the baseline and exits 0.
 * On subsequent runs, diffs against the baseline and fails if any pixel difference
 * exceeds the threshold (default 0.1% of pixels).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');

const ROOT = path.resolve(__dirname, '..');
const SNAPSHOTS_DIR = path.join(ROOT, 'snapshots');

const VIEWPORTS = [
  { name: 'mobile', width: 375 },
  { name: 'tablet', width: 768 },
  { name: 'desktop', width: 1280 },
];

const DIFF_THRESHOLD = 0.001; // 0.1% of pixels may differ
const PIXEL_THRESHOLD = 0.1;  // per-pixel color distance threshold for pixelmatch

const args = process.argv.slice(2);
const componentName = args.find(a => !a.startsWith('--'));
const updateBaseline = args.includes('--update');

if (!componentName) {
  console.error('Usage: node scripts/snapshot.js <component-name> [--update]');
  process.exit(2);
}

async function capture(browser, componentName, viewport) {
  const page = await browser.newPage();
  await page.setViewport({ width: viewport.width, height: 800, deviceScaleFactor: 2 });
  const url = `http://localhost:3001/components/${componentName}/${componentName}.stories.html`;
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 10000 });
  // Wait for fonts
  await page.evaluateHandle('document.fonts.ready');
  const buffer = await page.screenshot({ fullPage: true, type: 'png' });
  await page.close();
  return buffer;
}

async function diffImages(baselinePath, currentBuffer) {
  const baseline = PNG.sync.read(fs.readFileSync(baselinePath));
  const current = PNG.sync.read(currentBuffer);

  if (baseline.width !== current.width || baseline.height !== current.height) {
    return {
      match: false,
      reason: `dimensions differ: baseline ${baseline.width}×${baseline.height}, current ${current.width}×${current.height}`,
    };
  }

  const diff = new PNG({ width: baseline.width, height: baseline.height });
  const mismatchedPixels = pixelmatch(
    baseline.data,
    current.data,
    diff.data,
    baseline.width,
    baseline.height,
    { threshold: PIXEL_THRESHOLD }
  );

  const totalPixels = baseline.width * baseline.height;
  const mismatchRatio = mismatchedPixels / totalPixels;

  return {
    match: mismatchRatio <= DIFF_THRESHOLD,
    mismatchedPixels,
    totalPixels,
    mismatchRatio,
    diff,
  };
}

async function main() {
  const componentSnapshotDir = path.join(SNAPSHOTS_DIR, componentName);
  fs.mkdirSync(componentSnapshotDir, { recursive: true });

  const browser = await puppeteer.launch({ headless: 'new' });
  let hasFailures = false;

  for (const vp of VIEWPORTS) {
    const baselinePath = path.join(componentSnapshotDir, `${vp.name}.baseline.png`);
    const currentPath = path.join(componentSnapshotDir, `${vp.name}.current.png`);
    const diffPath = path.join(componentSnapshotDir, `${vp.name}.diff.png`);

    const currentBuffer = await capture(browser, componentName, vp);

    if (!fs.existsSync(baselinePath) || updateBaseline) {
      fs.writeFileSync(baselinePath, currentBuffer);
      console.log(`  baseline written: ${path.relative(ROOT, baselinePath)}`);
      continue;
    }

    fs.writeFileSync(currentPath, currentBuffer);
    const result = await diffImages(baselinePath, currentBuffer);

    if (result.match === false && result.reason) {
      console.log(`  ✗ ${vp.name}: ${result.reason}`);
      hasFailures = true;
      continue;
    }

    if (result.match) {
      console.log(`  ✓ ${vp.name}: matches baseline (${result.mismatchedPixels}/${result.totalPixels} px diff, ${(result.mismatchRatio * 100).toFixed(3)}%)`);
      // Clean up intermediate files on pass
      fs.unlinkSync(currentPath);
    } else {
      console.log(`  ✗ ${vp.name}: ${result.mismatchedPixels}/${result.totalPixels} px diff (${(result.mismatchRatio * 100).toFixed(3)}%, threshold ${(DIFF_THRESHOLD * 100).toFixed(3)}%)`);
      fs.writeFileSync(diffPath, PNG.sync.write(result.diff));
      console.log(`    diff image: ${path.relative(ROOT, diffPath)}`);
      hasFailures = true;
    }
  }

  await browser.close();

  if (hasFailures) {
    console.log('');
    console.log('Visual regression detected.');
    console.log('If the change is intentional, update the baseline:');
    console.log(`  npm run snapshot -- ${componentName} --update`);
    process.exit(1);
  }

  process.exit(0);
}

main().catch(err => {
  console.error('Unexpected error:', err);
  process.exit(2);
});
