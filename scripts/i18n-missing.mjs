// يطبع نصوص t('...') الموجودة في الكود وليس لها ترجمة في en.json
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const en = JSON.parse(readFileSync('src/i18n/en.json', 'utf8'));
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (p.includes('content') && p.includes('questions') ? [] : walk(p)) : [p]; });
const missing = new Set();
for (const f of walk('src').filter((p) => /\.(tsx?|)$/.test(p) && /\.(ts|tsx)$/.test(p))) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) {
    const k = m[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\');
    if (/[؀-ۿ]/.test(k) && !(k in en)) missing.add(`${f}: ${k}`);
  }
}
console.log([...missing].join('\n') || 'لا نقص ✓');
