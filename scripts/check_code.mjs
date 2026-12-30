/**
 * Static Code, Contract & Localization Checker (lint + type/contract check)
 * Verifies:
 * 1. JS syntax across all browser, Node, and Cloudflare ESM modules
 * 2. 100% i18n key & type parity across RU / KK / EN in i18n_insights.js
 * 3. Every data-i18n and data-i18n-ph attribute in index.html resolves to a valid string key
 * 4. Every getElementById(...) in script.js and ai_chat.js corresponds to an existing id in index.html
 * 5. Cloudflare Worker & Pages Function share _gemini_core.js and enforce security controls
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

console.log('🔎 [1/5] Syntax check across all JS/MJS modules...');
const jsFiles = [
  'geo_data.js',
  'analytics_engine.js',
  'api_provider.js',
  'i18n_insights.js',
  'ai_chat.js',
  'script.js',
  'worker.js',
  'functions/_gemini_core.js',
  'functions/api/gemini.js',
  'tests/test_audit.js',
  'scripts/build_shareable.mjs'
];

for (const rel of jsFiles) {
  execFileSync(process.execPath, ['--check', path.join(root, rel)], { stdio: 'inherit' });
}

console.log('🔎 [2/5] Checking RU / KK / EN localization key & type parity...');
const I18n = require(path.join(root, 'i18n_insights.js'));
const ruKeys = Object.keys(I18n.UI_STRINGS.ru).sort();
for (const lang of ['kk', 'en']) {
  const langKeys = Object.keys(I18n.UI_STRINGS[lang]).sort();
  const missingInLang = ruKeys.filter(k => !langKeys.includes(k));
  const extraInLang = langKeys.filter(k => !ruKeys.includes(k));
  assert.strictEqual(missingInLang.length, 0, `Missing i18n keys in ${lang}: ${missingInLang.join(', ')}`);
  assert.strictEqual(extraInLang.length, 0, `Extra i18n keys in ${lang}: ${extraInLang.join(', ')}`);

  for (const k of ruKeys) {
    assert.strictEqual(
      typeof I18n.UI_STRINGS[lang][k],
      typeof I18n.UI_STRINGS.ru[k],
      `Type mismatch for i18n key "${k}" between ru and ${lang}`
    );
  }
}

console.log('🔎 [3/5] Checking HTML data-i18n / data-i18n-ph contract against UI_STRINGS...');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const i18nAttrRe = /\bdata-i18n(?:-ph)?="([^"]+)"/g;
let match;
while ((match = i18nAttrRe.exec(html)) !== null) {
  const key = match[1];
  assert(
    typeof I18n.UI_STRINGS.ru[key] === 'string',
    `HTML references data-i18n key "${key}" which is missing or not a string in UI_STRINGS`
  );
}

console.log('🔎 [4/5] Checking DOM ID references across script.js and ai_chat.js...');
const htmlIds = new Set();
const idRe = /\bid="([^"]+)"/g;
while ((match = idRe.exec(html)) !== null) {
  htmlIds.add(match[1]);
}

for (const rel of ['script.js', 'ai_chat.js']) {
  const src = fs.readFileSync(path.join(root, rel), 'utf8');
  const getByIdRe = /getElementById\(\s*['"]([^'"]+)['"]\s*\)/g;
  while ((match = getByIdRe.exec(src)) !== null) {
    const refId = match[1];
    assert(htmlIds.has(refId), `${rel} calls getElementById('${refId}'), but #${refId} is missing in index.html`);
  }
}

console.log('🔎 [5/5] Verifying Cloudflare Worker & Pages Function runtime contracts...');
const workerMod = await import(pathToFileURL(path.join(root, 'worker.js')).href);
const pagesMod = await import(pathToFileURL(path.join(root, 'functions/api/gemini.js')).href);
assert.strictEqual(typeof workerMod.default?.fetch, 'function', 'worker.js must export default.fetch');
assert.strictEqual(typeof pagesMod.onRequestGet, 'function', 'functions/api/gemini.js must export onRequestGet');
assert.strictEqual(typeof pagesMod.onRequestPost, 'function', 'functions/api/gemini.js must export onRequestPost');

const getResp = await workerMod.default.fetch(new Request('https://example.com/api/gemini', { method: 'GET' }), {});
assert.strictEqual(getResp.status, 200);
assert.strictEqual(getResp.headers.get('X-Frame-Options'), 'DENY');
assert.strictEqual(getResp.headers.get('X-Content-Type-Options'), 'nosniff');

const crossOriginResp = await workerMod.default.fetch(
  new Request('https://example.com/api/gemini', {
    method: 'POST',
    headers: { 'Origin': 'https://evil.example', 'Content-Type': 'application/json' },
    body: '{}'
  }),
  { GEMINI_API_KEY: 'dummy' }
);
assert.strictEqual(crossOriginResp.status, 403);

console.log('✅ All static checks, DOM contracts, i18n parity, and Worker contracts passed!');
