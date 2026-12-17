// Gemini TTS يُلحق أحيانًا في آخر الصوت نبضة مقصوصة (clipping) بعد صمت قصير: هذه «الخرخشة».
// نبحث في آخر 0.5 ثانية عن صمت (< -42dB لمدة ≥ 40ms) يليه صوت عالٍ، ونقطع عنده، ثم نضيف تلاشيًا قصيرًا.
const RATE = 24000;
const WIN = 480; // 20ms

const db = (b: Buffer, from: number) => {
  let s = 0;
  for (let j = from; j < from + WIN; j++) {
    const v = b.readInt16LE(j * 2);
    s += v * v;
  }
  return 20 * Math.log10(Math.sqrt(s / WIN) / 32768 + 1e-9);
};

export function trimTail(pcm: Buffer): { pcm: Buffer; cutMs: number } {
  const n = pcm.length / 2;
  const from = Math.max(0, n - Math.floor(RATE * 0.5));
  let cut = -1;
  for (let i = from; i + WIN * 2 <= n; i += WIN) {
    if (db(pcm, i) < -42 && db(pcm, i + WIN) < -42) {
      // صمت: هل يتبعه صوت عالٍ حتى النهاية؟
      let loud = false;
      for (let k = i + WIN * 2; k + WIN <= n; k += WIN) if (db(pcm, k) > -25) loud = true;
      if (loud) {
        cut = i;
        break;
      }
    }
  }
  if (cut < 0) return { pcm, cutMs: 0 };
  const out = Buffer.from(pcm.subarray(0, cut * 2));
  const fade = Math.min(Math.floor(RATE * 0.03), cut);
  for (let k = 0; k < fade; k++) {
    const idx = (cut - fade + k) * 2;
    out.writeInt16LE(Math.round(out.readInt16LE(idx) * (1 - k / fade)), idx);
  }
  return { pcm: out, cutMs: Math.round(((n - cut) / RATE) * 1000) };
}
