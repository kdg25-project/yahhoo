import type { Article, ArticleInput, ArticleSummary } from './article-schema.js'

export class ArticleNotFoundError extends Error {}
export class ArticleConflictError extends Error {}
export class InvalidArticleIdError extends Error {}
export class ArticleDataError extends Error {}

/** Storage contract shared by the local MDX server and the Worker bundle. */
export interface ArticleRepository {
  list(filters?: { category?: string; query?: string }): Promise<ArticleSummary[]>
  get(id: string): Promise<Article>
  create(article: ArticleInput): Promise<Article>
  replace(id: string, article: ArticleInput): Promise<Article>
}

export function toArticleSummaries(
  articles: readonly Article[],
  filters: { category?: string; query?: string } = {},
): ArticleSummary[] {
  const normalizedQuery = normalizeSearchText(filters.query ?? '')
  return articles
    .filter((article) => !filters.category || article.category === filters.category)
    .filter((article) => !normalizedQuery || matchesQuery(article, normalizedQuery))
    .map(({ body: _body, ...summary }) => summary)
    .sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt) || left.id.localeCompare(right.id))
}

function matchesQuery(article: Article, query: string) {
  return [article.title, article.mountain?.name, ...(article.tags ?? [])]
    .filter((value): value is string => Boolean(value))
    .some((value) => normalizeSearchText(value).includes(query))
}

function normalizeSearchText(value: string) {
  return value
    .normalize('NFKC')
    .toLocaleLowerCase('ja-JP')
    .replace(/[\u30a1-\u30f6]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 0x60))
    .replace(/[\u3095\u3096]/g, (character) => character === 'ゕ' ? 'か' : 'け')
    .replaceAll('峯', '峰')
    .trim()
}
