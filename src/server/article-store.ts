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
  const normalizedQuery = filters.query?.trim().toLocaleLowerCase('ja-JP')
  return articles
    .filter((article) => !filters.category || article.category === filters.category)
    .filter((article) => !normalizedQuery || matchesQuery(article, normalizedQuery))
    .map(({ body: _body, ...summary }) => summary)
    .sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt) || left.id.localeCompare(right.id))
}

function matchesQuery(article: Article, query: string) {
  return article.title.toLocaleLowerCase('ja-JP').includes(query)
    || article.mountain?.name.toLocaleLowerCase('ja-JP').includes(query)
}
