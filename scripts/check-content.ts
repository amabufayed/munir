// فحص سلامة المحتوى: معرّفات فريدة، روابط أسئلة مرتبطة صحيحة، أنشطة صالحة، تصنيفات موجودة.
import { questionsAr, journeys } from '../src/content/index.ts';
import { categories } from '../src/content/categories.ts';
import { checkQuestions } from '../src/content/check.ts';

const errors = checkQuestions(questionsAr, journeys, categories.map((c) => c.slug));
console.log(`عدد الأسئلة: ${questionsAr.length} | التصنيفات: ${categories.length}`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('المحتوى سليم ✓');
