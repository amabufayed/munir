// يعيد معالجة ملفات mp3 الموجودة: يقصّ نبضة نهاية الصوت (الخرخشة) ويعيد الترميز.
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { trimTail } from './trim-tail';

for (const lang of ['ar', 'en']) {
  const dir = join('public', 'audio', lang);
  let files: string[] = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.mp3'));
  } catch {
    continue;
  }
  for (const f of files) {
    const p = join(dir, f);
    const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', p, '-ar', '24000', '-ac', '1', '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
    const { pcm: t, cutMs } = trimTail(pcm);
    if (!cutMs) continue;
    const out = execFileSync('ffmpeg', ['-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '48k', '-f', 'mp3', 'pipe:1'], { input: t, maxBuffer: 1 << 28 });
    writeFileSync(p, out);
    console.log(`${lang}/${f}: قُصّ ${cutMs}ms`);
  }
}
