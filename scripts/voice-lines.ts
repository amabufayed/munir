// يستخرج كل الجمل التي يقولها مُنير بصوته، من المحتوى مباشرة (لا من نسخة يدوية).
// آية القرآن والحديث لا تدخل هنا أبدًا: التسجيل الآلي قد يخطئ في نطقها، فتبقى نصًّا مكتوبًا.
import { questions } from '../src/content';
import { phrases } from '../src/content/phrases';
import { normalizeVoiceText, voiceKey } from '../src/lib/voiceKey';

export interface VoiceLine { key: string; text: string; source: string }

export function collectArabicLines(): VoiceLine[] {
  const out = new Map<string, VoiceLine>();
  const add = (text: string, source: string) => {
    const t = normalizeVoiceText(text);
    if (!t) return;
    const key = voiceKey(t);
    if (!out.has(key)) out.set(key, { key, text: t, source });
  };
  for (const [group, v] of Object.entries(phrases)) {
    (Array.isArray(v) ? v : [v]).forEach((t, i) => add(t, `phrases.${group}[${i}]`));
  }
  for (const q of questions) {
    add(q.introduction.munir, `${q.slug}.intro`);
    add(q.introduction.warmUp, `${q.slug}.warmUp`);
    add(q.introduction.thinkFirst.prompt, `${q.slug}.thinkPrompt`);
    add(q.introduction.thinkFirst.reply, `${q.slug}.thinkReply`);
    add(q.simpleAnswer, `${q.slug}.simpleAnswer`);
    add(q.intermediateAnswer, `${q.slug}.intermediateAnswer`);
    add(q.advancedAnswer, `${q.slug}.advancedAnswer`);
    add(q.reflectionQuestion, `${q.slug}.reflection`);
  }
  return [...out.values()];
}
