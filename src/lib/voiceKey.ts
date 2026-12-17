// مفتاح الملف الصوتي = لغة + بصمة النص الحرفي. إن تغيّر النص تغيّر المفتاح فلا يُشغَّل صوت قديم لنص جديد.
export type VoiceLang = 'ar' | 'en';

export function normalizeVoiceText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** FNV-1a 64 بت (بجزأين 32) بصيغة hex، ويعمل بنفس النتيجة في المتصفح وفي Node */
export function voiceKey(text: string): string {
  const s = normalizeVoiceText(text);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ ((c << 5) | (c >>> 11)), 0x85ebca6b) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

export const audioPath = (lang: VoiceLang, text: string) => `audio/${lang}/${voiceKey(text)}.mp3`;
