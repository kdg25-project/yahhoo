import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'

import YAML from 'yaml'

import {
  articleIdSchema,
  articleInputSchema,
  articleMetadataSchema,
  type Article,
  type ArticleInput,
  type ArticleSummary,
} from './article-schema.js'

export class ArticleNotFoundError extends Error {}
export class ArticleConflictError extends Error {}
export class InvalidArticleIdError extends Error {}
export class ArticleDataError extends Error {}

export interface ArticleRepository {
  list(filters?: { category?: string; query?: string }): Promise<ArticleSummary[]>
  get(id: string): Promise<Article>
  create(article: ArticleInput): Promise<Article>
  replace(id: string, article: ArticleInput): Promise<Article>
}

export class MdxArticleRepository implements ArticleRepository {
  private writeQueue = Promise.resolve()

  constructor(private readonly articlesDirectory = process.env.YAHHOO_ARTICLES_DIR ?? 'content/articles') {}

  async list(filters: { category?: string; query?: string } = {}): Promise<ArticleSummary[]> {
    const files = await this.findMdxFiles()
    const articles = await Promise.all(files.map((file) => this.readArticleFile(file)))
    const normalizedQuery = filters.query?.trim().toLocaleLowerCase('ja-JP')

    return articles
      .filter((article) => !filters.category || article.category === filters.category)
      .filter((article) => !normalizedQuery || this.matchesQuery(article, normalizedQuery))
      .map(({ body: _body, ...summary }) => summary)
      .sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt) || left.id.localeCompare(right.id))
  }

  async get(id: string): Promise<Article> {
    return this.readArticleFile(this.articlePath(id))
  }

  async create(article: ArticleInput): Promise<Article> {
    return this.exclusively(async () => {
      const path = this.articlePath(article.id)
      if (await this.pathExists(path)) {
        throw new ArticleConflictError(`記事 ${article.id} はすでに存在します。`)
      }

      await this.writeArticleFile(path, article)
      return article
    })
  }

  async replace(id: string, article: ArticleInput): Promise<Article> {
    return this.exclusively(async () => {
      if (id !== article.id) {
        throw new InvalidArticleIdError('URLのidと本文のidが一致しません。')
      }

      const path = this.articlePath(id)
      if (!(await this.pathExists(path))) {
        throw new ArticleNotFoundError(`記事 ${id} が見つかりません。`)
      }

      await this.writeArticleFile(path, article)
      return article
    })
  }

  private async findMdxFiles() {
    try {
      const entries = await readdir(this.articlesDirectory, { withFileTypes: true })
      return entries
        .filter((entry) => entry.isFile() && entry.name.endsWith('.mdx'))
        .map((entry) => join(this.articlesDirectory, entry.name))
    } catch (error) {
      if (this.isMissingFile(error)) return []
      throw error
    }
  }

  private articlePath(id: string) {
    const parsedId = articleIdSchema.safeParse(id)
    if (!parsedId.success) throw new InvalidArticleIdError('記事idが不正です。')
    return join(this.articlesDirectory, `${parsedId.data}.mdx`)
  }

  private async readArticleFile(path: string): Promise<Article> {
    let raw: string
    try {
      raw = await readFile(path, 'utf8')
    } catch (error) {
      if (this.isMissingFile(error)) throw new ArticleNotFoundError('記事が見つかりません。')
      throw error
    }

    const parsed = parseMdxDocument(raw)
    const metadata = articleMetadataSchema.safeParse(parsed.metadata)
    if (!metadata.success) {
      throw new ArticleDataError(`記事ファイルのfront matterが不正です: ${path}`)
    }

    const fileId = basename(path).replace(/\.mdx$/, '')
    if (fileId !== metadata.data.id) {
      throw new ArticleDataError(`記事idとファイル名が一致しません: ${path}`)
    }

    const article = articleInputSchema.safeParse({ ...metadata.data, body: parsed.body })
    if (!article.success) throw new ArticleDataError(`記事本文が不正です: ${path}`)
    return article.data
  }

  private async writeArticleFile(path: string, article: ArticleInput) {
    await mkdir(dirname(path), { recursive: true })
    const validated = articleInputSchema.parse(article)
    const { body, ...metadata } = validated
    const temporaryPath = `${path}.${randomUUID()}.tmp`
    const document = stringifyMdxDocument(metadata, body)

    try {
      await writeFile(temporaryPath, document, { encoding: 'utf8', mode: 0o600 })
      await rename(temporaryPath, path)
    } catch (caught) {
      await unlink(temporaryPath).catch(() => undefined)
      throw caught
    }
  }

  private matchesQuery(article: Article, query: string) {
    return article.title.toLocaleLowerCase('ja-JP').includes(query)
      || article.mountain?.name.toLocaleLowerCase('ja-JP').includes(query)
  }

  private async pathExists(path: string) {
    try {
      await stat(path)
      return true
    } catch (error) {
      if (this.isMissingFile(error)) return false
      throw error
    }
  }

  private isMissingFile(error: unknown): error is NodeJS.ErrnoException {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT'
  }

  private exclusively<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.writeQueue.then(operation, operation)
    this.writeQueue = result.then(() => undefined, () => undefined)
    return result
  }
}

function parseMdxDocument(raw: string) {
  const lineEnding = raw.startsWith('---\r\n') ? '\r\n' : raw.startsWith('---\n') ? '\n' : undefined
  if (!lineEnding) {
    throw new ArticleDataError('記事ファイルはYAML front matterで始める必要があります。')
  }

  const openingLength = 3 + lineEnding.length
  const closingDelimiterPattern = /\r?\n---\r?\n/g
  closingDelimiterPattern.lastIndex = openingLength
  const closingDelimiter = closingDelimiterPattern.exec(raw)
  if (!closingDelimiter || closingDelimiter.index < openingLength) {
    throw new ArticleDataError('記事ファイルのYAML front matterが閉じられていません。')
  }

  try {
    return {
      metadata: YAML.parse(raw.slice(openingLength, closingDelimiter.index), { prettyErrors: true, strict: true, uniqueKeys: true }),
      body: raw.slice(closingDelimiter.index + closingDelimiter[0].length),
    }
  } catch {
    throw new ArticleDataError('記事ファイルのYAML front matterを解析できません。')
  }
}

function stringifyMdxDocument(metadata: Record<string, unknown>, body: string) {
  return `---\n${YAML.stringify(metadata)}---\n${body}`
}
