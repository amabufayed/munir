import { categories } from '../content/categories';
import type { IconName, Question } from '../content/types';
import type { MunirState } from './storage';
import { quote, t } from './i18n';

export interface Badge {
  id: string;
  title: string;
  desc: string;
  icon: IconName;
  earned: boolean;
}

// شارات هادئة مرتبطة بالفهم والاكتشاف، لا بالمنافسة ولا بالسرعة.
export function computeBadges(state: MunirState, questions: Question[]): Badge[] {
  const done = Object.keys(state.completed);
  const doneSet = new Set(done);
  const reflections = Object.keys(state.reflections).length;
  const solved = Object.keys(state.activitiesSolved).length;

  const list: Badge[] = [
    { id: 'first-light', title: t('أول نور'), desc: t('أكملت أول رحلة سؤال.'), icon: 'lamp', earned: done.length >= 1 },
    { id: 'explorer', title: t('مستكشف'), desc: t('أكملت خمس رحلات.'), icon: 'path', earned: done.length >= 5 },
    { id: 'seeker', title: t('باحث عن النور'), desc: t('أكملت اثنتي عشرة رحلة.'), icon: 'star', earned: done.length >= 12 },
    { id: 'thinker', title: t('المتأمل'), desc: t('توقفت لتتأمل في ثلاثة أسئلة.'), icon: 'moon', earned: reflections >= 3 },
    { id: 'solver', title: t('العقل النشيط'), desc: t('حللت عشرة أنشطة.'), icon: 'key', earned: solved >= 10 },
    { id: 'curious', title: t('صديق السؤال'), desc: t('حفظت ثلاثة أسئلة في المفضلة.'), icon: 'heart', earned: state.favorites.length >= 3 },
  ];

  for (const c of categories) {
    const inCat = questions.filter((q) => q.category === c.slug);
    if (inCat.length === 0) continue;
    list.push({
      id: `cat-${c.slug}`,
      title: t('رحلة {c}', { c: c.title }),
      desc: t('أكملت كل أسئلة {c}.', { c: quote(c.title) }),
      icon: 'shield',
      earned: inCat.every((q) => doneSet.has(q.slug)),
    });
  }
  return list;
}
