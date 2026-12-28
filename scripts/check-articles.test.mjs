import { expect, test } from 'bun:test';
import { checkArticle } from './check-articles.mjs';

function article(metadata) {
  return `---\npublished: true\n${metadata}\n---\n本文\n`;
}

test('accepts JST dates, times and reservations and lets drafts omit the date', () => {
  checkArticle(article('published_at: 2024-02-29'));
  checkArticle(article('published_at: "2050-01-01 23:59"'));
  checkArticle('---\npublished: false\n---\n');
});

test('requires a real published_at in the front matter of published articles', () => {
  for (const value of ['', '2026-02-29', '2026-01-01 24:00', '2026-01-01 01:60', '2026-1-1']) {
    expect(() => checkArticle(article(`published_at: ${value}`))).toThrow('published_at');
  }
  expect(() => checkArticle(article('') + 'published_at: 2026-01-01')).toThrow('published_at');
});

test('rejects ambiguous publication status or broken front matter', () => {
  expect(() => checkArticle('---\npublished: "true"\n---\n')).toThrow('published');
  expect(() => checkArticle('---\npublished: true\n')).toThrow('Front Matter');
});

test('rejects duplicate fields before checking whether an article is a draft', () => {
  expect(() => checkArticle(article('published: false'))).toThrow();
  expect(() => checkArticle(article('published_at: 2026-07-09\npublished_at: 2026-07-09 22:42'))).toThrow();
});
