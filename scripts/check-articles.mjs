import { parse } from 'yaml';

export function checkArticle(markdown) {
  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown);
  if (!header) throw new Error('Front Matter がありません。');

  const data = parse(header[1]);
  if (data?.published === false) return;
  if (data?.published !== true) throw new Error('published に true または false を指定してください。');

  // Round-trip the calendar components to reject normalized values such as February 30.
  const match = /^(\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2}))?$/.exec(data.published_at);
  if (match && typeof data.published_at === 'string') {
    const iso = `${match[1]}T${match[2] ?? '00:00'}:00.000Z`;
    const date = new Date(iso);
    if (Number.isFinite(date.getTime()) && date.toISOString() === iso) return;
  }
  throw new Error('published_at に日本時間の YYYY-MM-DD または YYYY-MM-DD hh:mm を指定してください。');
}

if (import.meta.main) {
  for (const path of new Bun.Glob('articles/*.md').scanSync()) {
    try {
      checkArticle(await Bun.file(path).text());
    } catch (error) {
      console.error(`${path}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
