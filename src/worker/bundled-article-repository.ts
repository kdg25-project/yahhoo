import { articleInputSchema, type Article, type ArticleInput, type ArticleSummary } from '../server/article-schema.js'
import {
  ArticleNotFoundError,
  toArticleSummaries,
  type ArticleRepository,
} from '../server/article-store.js'
import { bundledArticles } from './bundled-articles.generated.js'

/** Immutable article data embedded in the Worker at build time. */
export class BundledArticleRepository implements ArticleRepository {
  private readonly articles: readonly Article[]

  constructor(articles: readonly unknown[] = bundledArticles) {
    this.articles = articles.map((article) => articleInputSchema.parse(article))
  }

  async list(filters: { category?: string; query?: string } = {}): Promise<ArticleSummary[]> {
    return toArticleSummaries(this.articles, filters)
  }

  async get(id: string): Promise<Article> {
    const article = this.articles.find((candidate) => candidate.id === id)
    if (!article) throw new ArticleNotFoundError(`記事 ${id} が見つかりません。`)
    return article
  }

  async create(_article: ArticleInput): Promise<Article> {
    throw new Error('Bundled articles are read-only.')
  }

  async replace(_id: string, _article: ArticleInput): Promise<Article> {
    throw new Error('Bundled articles are read-only.')
  }
}
