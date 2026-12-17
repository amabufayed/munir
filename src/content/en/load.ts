// يجمع ملفات الترجمة الإنجليزية (ملف JSON لكل سؤال) في كائن واحد باسم الـslug.
const files = import.meta.glob('./q/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;
const out: Record<string, unknown> = {};
for (const [path, data] of Object.entries(files)) out[path.replace('./q/', '').replace('.json', '')] = data;
export default out;
