#!/usr/bin/env node
/**
 * cache.js — inspect and manage the Figma response cache
 *
 * Usage:
 *   node scripts/cache.js list           # show cached nodes with age
 *   node scripts/cache.js clear          # remove all cached responses
 *   node scripts/cache.js clear <nodeId> # remove one cached response
 *   node scripts/cache.js stale          # list entries older than 24h
 */

const fs = require('fs');
const path = require('path');

const CACHE_DIR = path.resolve(__dirname, '..', '.figma-cache');
const TTL_MS = 24 * 60 * 60 * 1000;

const [, , command, arg] = process.argv;

if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

function list() {
  const files = fs.readdirSync(CACHE_DIR).filter(f => f.endsWith('.json'));
  if (files.length === 0) {
    console.log('Cache is empty.');
    return;
  }
  console.log(`${files.length} cached entries in ${CACHE_DIR}:`);
  console.log('');
  for (const f of files) {
    const stat = fs.statSync(path.join(CACHE_DIR, f));
    const ageHours = (Date.now() - stat.mtimeMs) / (60 * 60 * 1000);
    const sizeKb = (stat.size / 1024).toFixed(1);
    const marker = ageHours > 24 ? ' ⚠ stale' : '';
    console.log(`  ${f.padEnd(30)} ${ageHours.toFixed(1).padStart(6)}h  ${sizeKb.padStart(8)}KB${marker}`);
  }
}

function clear(nodeId) {
  if (nodeId) {
    const p = path.join(CACHE_DIR, `${nodeId}.json`);
    if (fs.existsSync(p)) {
      fs.unlinkSync(p);
      console.log(`✓ Removed ${nodeId}.json`);
    } else {
      console.log(`No cache entry for ${nodeId}.`);
    }
    return;
  }
  const files = fs.readdirSync(CACHE_DIR).filter(f => f.endsWith('.json'));
  for (const f of files) fs.unlinkSync(path.join(CACHE_DIR, f));
  console.log(`✓ Cleared ${files.length} cache entries.`);
}

function stale() {
  const files = fs.readdirSync(CACHE_DIR).filter(f => f.endsWith('.json'));
  const staleFiles = files.filter(f => {
    const stat = fs.statSync(path.join(CACHE_DIR, f));
    return Date.now() - stat.mtimeMs > TTL_MS;
  });
  if (staleFiles.length === 0) {
    console.log('No stale cache entries.');
    return;
  }
  console.log(`${staleFiles.length} stale entries (> 24h):`);
  for (const f of staleFiles) console.log(`  ${f}`);
}

switch (command) {
  case 'list':  list(); break;
  case 'clear': clear(arg); break;
  case 'stale': stale(); break;
  default:
    console.log('Usage: cache.js <list|clear|stale> [nodeId]');
    process.exit(1);
}
