import { questions } from '../content';
import type { Question } from '../content/types';
import type { MunirState } from './storage';

/** السؤال التالي الذي لم يكتمل، المناسب لعمر الطفل، بدءًا مما بعد السؤال الحالي */
export function nextQuestion({ age, completed }: Pick<MunirState, 'age' | 'completed'>, after?: string): Question | undefined {
  const i = questions.findIndex((q) => q.slug === after) + 1;
  const ordered = [...questions.slice(i), ...questions.slice(0, i)].filter((q) => q.slug !== after && !completed[q.slug]);
  return ordered.find((q) => !age || q.ageGroups.includes(age)) ?? ordered[0];
}
