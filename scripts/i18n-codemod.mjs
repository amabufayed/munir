import { readFileSync, writeFileSync } from 'node:fs';
const files = process.argv.slice(2);
const AR = /[؀-ۿ]/;
const found = new Set();
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const wrap = (s) => { const k = s.replace(/\s+/g, ' ').trim(); found.add(k); return `t('${esc(k)}')`; };
for (const f of files) {
  const src = readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  const lines = src.split('\n');
  const out = [];
  let buf = []; let bufIndent = '';
  const flush = () => { if (buf.length) { out.push(`${bufIndent}{${wrap(buf.join(' '))}}`); buf = []; } };
  let inBlockComment = false;
  for (let line of lines) {
    const tr = line.trim();
    if (inBlockComment) { out.push(line); if (tr.includes('*/')) inBlockComment = false; continue; }
    if (tr.startsWith('/*')) { flush(); out.push(line); if (!tr.includes('*/')) inBlockComment = true; continue; }
    if (tr.startsWith('//') || tr.startsWith('*') || tr.startsWith('{/*')) { flush(); out.push(line); continue; }
    // سطر نص عربي خالص (محتوى JSX)
    if (AR.test(tr) && !/[<>{}=`;]/.test(tr.replace(/&[a-z]+;/g, '')) && !/^['"]/.test(tr) && !/['"],?$/.test(tr)) {
      if (!buf.length) bufIndent = line.match(/^\s*/)[0];
      buf.push(tr); continue;
    }
    flush();
    if (tr.startsWith('import ')) { out.push(line); continue; }
    // خصائص
    line = line.replace(/(\b(?:aria-label|title|placeholder|alt|label)=)"([^"{}]*[؀-ۿ][^"{}]*)"/g, (_, a, s) => `${a}{${wrap(s)}}`);
    // نص بين وسمين على السطر نفسه أو بعد وسم إغلاق
    line = line.replace(/>([^<>{}\n]*[؀-ۿ][^<>{}\n]*)</g, (_, s) => { const lead = s.match(/^\s*/)[0]; const trail = s.match(/\s*$/)[0]; return `>${lead}{${wrap(s)}}${trail}<`; });
    line = line.replace(/(<\/[A-Za-z0-9]+>)([^<>{}\n'"`]*[؀-ۿ][^<>{}\n'"`]*)$/, (_, a, s) => `${a} {${wrap(s)}}`);
    line = line.replace(/^(\s*)([^<>{}\n'"`=;]*[؀-ۿ][^<>{}\n'"`=;]*?)(\s*<[A-Za-z/])/, (m, i, s, rest) => `${i}{${wrap(s)}}${rest}`);
    // ثوابت نصية بين علامات اقتباس مفردة (ليست داخل t() أصلًا)
    line = line.replace(/(?<!t\()'([^'\n\\]*[؀-ۿ][^'\n\\]*)'/g, (_, s) => wrap(s));
    out.push(line);
  }
  flush();
  let text = out.join('\n');
  if (text !== src.replace(/\r\n/g, '\n') && !/import \{[^}]*\bt\b[^}]*\} from '[^']*lib\/i18n'/.test(text)) {
    const rel = f.includes('/lib/') ? './i18n' : f.includes('/content/') ? '../lib/i18n' : '../lib/i18n';
    // أضف الاستيراد بعد آخر سطر import
    const ls = text.split('\n'); let last = -1; ls.forEach((l, i) => { if (/^import /.test(l) || /^} from /.test(l)) last = i; });
    ls.splice(last + 1, 0, `import { t } from '${rel}';`); text = ls.join('\n');
  }
  writeFileSync(f, text);
}
writeFileSync('scripts/i18n-strings.json', JSON.stringify([...found], null, 1));
console.log('strings', found.size);
