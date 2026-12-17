// يولّد ملفات صوت مُنير بـ Gemini TTS (الصوت Achird) ويحفظها في public/audio/<lang>/<hash>.mp3
// الاستخدام:  npm run voice            (يولّد الناقص فقط؛ أضف  -- --lang en  للإنجليزية)
//             npm run voice -- --list  (يكتب voice/script-ar.csv ويطبع عدد الحروف بلا توليد)
//             npm run voice -- --limit 20   (يولّد 20 ملفًا فقط للتجربة)
// المفتاح من متغير البيئة فقط ولا يُكتب في أي ملف:
//   OPENROUTER_API_KEY (يُفضَّل إن وُجد)  أو  GEMINI_API_KEY (مباشرة من Google).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { trimTail } from './trim-tail';
import { collectLines, type VoiceLang } from './voice-lines';

const MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
const VOICE = process.env.GEMINI_TTS_VOICE || 'Achird';
const STYLES: Record<VoiceLang, string> = {
  ar: "Read the transcript below aloud, in the voice of a warm, cheerful 9-year-old boy: clear and gentle, curious and friendly, speaking slowly and clearly, for a children's educational app. Arabic accent: neutral Modern Standard Arabic. Speak only the transcript, add no other words, and do not repeat it.\n\nTranscript:\n",
  en: "Read the transcript below aloud, in the voice of a warm, cheerful 9-year-old boy: clear and gentle, curious and friendly, speaking slowly and clearly, for a children's educational app. Language: English with a neutral, easy-to-understand accent. Speak only the transcript, add no other words, and do not repeat it.\n\nTranscript:\n",
};
const args = process.argv.slice(2);
const listOnly = args.includes('--list');
const limit = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity;
const lang: VoiceLang = args.includes('--lang') && args[args.indexOf('--lang') + 1] === 'en' ? 'en' : 'ar';
const STYLE = STYLES[lang];
const dir = join('public', 'audio', lang);
mkdirSync(dir, { recursive: true });
mkdirSync('voice', { recursive: true });

const lines = collectLines(lang);
const chars = lines.reduce((n, l) => n + l.text.length, 0);
const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
writeFileSync(`voice/script-${lang}.csv`, '﻿' + 'key,source,chars,text\n' + lines.map((l) => [l.key, l.source, l.text.length, q(l.text)].join(',')).join('\n') + '\n');
console.log(`الجمل: ${lines.length} | الحروف: ${chars} | الملف: voice/script-${lang}.csv`);

function writeIndex() {
  const have = readdirSync(dir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4));
  // نُدرج فقط ما يطابق جملة حالية، فلا يُعرض ملف قديم لنص تغيّر
  const valid = new Set(lines.map((l) => l.key));
  const ok = have.filter((k) => valid.has(k)).sort();
  const idxFile = join('public', 'audio', 'index.json');
  const prev = existsSync(idxFile) ? JSON.parse(readFileSync(idxFile, 'utf8')) : { ar: [], en: [] };
  writeFileSync(idxFile, JSON.stringify({ ar: prev.ar ?? [], en: prev.en ?? [], [lang]: ok }));
  return ok.length;
}

if (listOnly) {
  console.log(`جاهز حاليًا: ${writeIndex()} من ${lines.length}`);
  process.exit(0);
}

const orKey = process.env.OPENROUTER_API_KEY;
const key = process.env.GEMINI_API_KEY;
if (!orKey && !key) {
  console.error('لا يوجد OPENROUTER_API_KEY ولا GEMINI_API_KEY في متغيرات البيئة.');
  process.exit(1);
}
console.log('المزوّد: ' + (orKey ? 'OpenRouter' : 'Google مباشرة'));

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** مدة معقولة للنص: نرفض الصوت الذي يطول بشكل غير طبيعي (الموديل قد يضيف كلامًا) */
const maxSeconds = (text: string) => text.length * (lang === 'en' ? 0.1 : 0.14) + 3;
async function synthOpenRouter(text: string): Promise<Buffer> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const r = await fetch('https://openrouter.ai/api/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${orKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.OPENROUTER_TTS_MODEL || 'google/gemini-3.8-flash-tts', input: STYLE + text, voice: VOICE, response_format: 'pcm', provider: { only: ['google-ai-studio'] } }),
    });
    if (r.status === 402) {
      const body = await r.text();
      if (body.includes('in_flight')) {
        const wait = Math.min(Number(r.headers.get('retry-after')) || 60, 130);
        console.log(`  ميزانية الطلبات المعلّقة ممتلئة، أنتظر ${wait}ث`);
        await new Promise((res) => setTimeout(res, wait * 1000));
        attempt--;
        continue;
      }
    }
    if (r.status === 402) throw new Error('رصيد OpenRouter غير كافٍ. اشحن الرصيد ثم أعد التشغيل، وسيكمل من حيث توقف.');
    if (r.status === 401) throw new Error('مفتاح OpenRouter غير صالح.');
    if (r.status === 429 || r.status >= 500) {
      const wait = 10000 * (attempt + 1);
      console.log(`  انتظار ${wait / 1000}ث (حالة ${r.status})`);
      await sleep(wait);
      continue;
    }
    if (!r.ok) throw new Error(`خطأ ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const pcm = Buffer.from(await r.arrayBuffer());
    const secs = pcm.length / 48000;
    if (secs > maxSeconds(text)) {
      console.log(`  رُفض: ${secs.toFixed(1)}ث لنص من ${text.length} حرفًا، إعادة المحاولة`);
      continue;
    }
    return pcm;
  }
  throw new Error('استُنفدت المحاولات');
}

async function synth(text: string): Promise<Buffer> {
  if (orKey) return synthOpenRouter(text);
  for (let attempt = 0; attempt < 8; attempt++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': key!, 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: STYLE + text }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
      }),
    });
    if (r.status === 429) {
      const body = await r.text();
      if (/per day|PerDay/i.test(body)) throw new Error('انتهى الحد اليومي للباقة المجانية. أعد التشغيل غدًا وسيكمل من حيث توقف.');
      await sleep(20000);
      continue;
    }
    if (r.status >= 500) {
      const wait = 15000 * (attempt + 1);
      console.log(`  انتظار ${wait / 1000}ث (حالة ${r.status})`);
      await sleep(wait);
      continue;
    }
    const j: any = await r.json();
    const b64 = j?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!b64) throw new Error(`لا صوت: ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
    const pcm = Buffer.from(b64, 'base64');
    const secs = pcm.length / 48000;
    if (secs > maxSeconds(text)) {
      console.log(`  رُفض: ${secs.toFixed(1)}ث لنص من ${text.length} حرفًا، إعادة المحاولة`);
      await sleep(1500);
      continue;
    }
    return pcm;
  }
  throw new Error('استُنفدت المحاولات (على الأغلب حدّ الباقة المجانية)');
}

function pcmToMp3(pcm: Buffer, out: string) {
  // الإخراج PCM 16-bit، 24kHz، أحادي. ffmpeg يحوّله إلى mp3 صغير.
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '48k', out], { input: trimTail(pcm).pcm });
}

let made = 0;
const skipped: string[] = [];
for (const l of lines) {
  const file = join(dir, `${l.key}.mp3`);
  if (existsSync(file)) continue;
  if (made >= limit) break;
  try {
    pcmToMp3(await synth(l.text), file);
    made++;
    console.log(`✓ ${made} ${l.source}`);
  } catch (e) {
    const msg = (e as Error).message;
    console.error(`✗ ${l.source}: ${msg}`);
    // أخطاء قاتلة (رصيد/مفتاح/حد يومي): نتوقف ويُستأنف لاحقًا. غير ذلك: نتخطى هذه الجملة ونكمل.
    if (/رصيد|مفتاح|الحد اليومي|الحدّ|Gemini|لا صوت/.test(msg)) break;
    skipped.push(l.source);
  }
  writeIndex();
  await sleep(1500);
}
if (skipped.length) console.log(`تُخطّيت ${skipped.length}: ${skipped.join(', ')} — أعد التشغيل لمحاولتها`);
console.log(`تم. الملفات الجاهزة: ${writeIndex()} من ${lines.length}`);
