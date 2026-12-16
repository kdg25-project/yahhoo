import { Hono, type Context } from 'hono'

import { categories } from '../lib/categories.js'
import { articleIdSchema, articleInputSchema, isCategoryId, type ArticleInput } from './article-schema.js'
import {
  ArticleConflictError,
  ArticleDataError,
  ArticleNotFoundError,
  InvalidArticleIdError,
  type ArticleRepository,
} from './article-store.js'
import { createWeatherService, WeatherUnavailableError } from './weather.js'

const maxJsonBytes = 256 * 1024
type WeatherService = ReturnType<typeof createWeatherService>

export interface ArticleApiOptions {
  repository: ArticleRepository
  weatherService?: WeatherService
  /** Omit this callback in read-only deployments such as Cloudflare Workers. */
  authorizeEditor?: (context: Context) => boolean
}

/** API routes that use only Web Platform APIs, for Node.js and Workers alike. */
export function createArticleApi(options: ArticleApiOptions) {
  const { repository } = options
  const weatherService = options.weatherService ?? createWeatherService()
  const app = new Hono().basePath('/api')

  app.get('/health', (context) => context.json({ status: 'ok' }))
  app.get('/categories', (context) => context.json({ categories }))

  app.get('/articles', async (context) => {
    const category = context.req.query('category')
    const query = context.req.query('q')
    if (category && !isCategoryId(category)) return apiError(context, 400, 'INVALID_CATEGORY', 'カテゴリが不正です。')
    if (query && query.length > 100) return apiError(context, 400, 'INVALID_QUERY', '検索語は100文字以内で指定してください。')
    return context.json({ articles: await repository.list({ category, query }) })
  })

  app.get('/articles/:id/weather', async (context) => {
    const id = parseRequestId(context)
    if (!id) return apiError(context, 400, 'INVALID_ARTICLE_ID', '記事idが不正です。')
    const article = await repository.get(id)
    const mountain = article.mountain
    if (!mountain || mountain.latitude === undefined || mountain.longitude === undefined) {
      return apiError(context, 422, 'WEATHER_COORDINATES_REQUIRED', 'この記事には天気表示用の座標がありません。')
    }
    try {
      return context.json({ articleId: article.id, weather: await weatherService({ latitude: mountain.latitude, longitude: mountain.longitude, elevationMeters: mountain.elevationMeters }) })
    } catch (caught) {
      if (caught instanceof WeatherUnavailableError) return apiError(context, 503, 'WEATHER_UNAVAILABLE', '天気情報を取得できませんでした。')
      throw caught
    }
  })

  app.get('/articles/:id', async (context) => {
    const id = parseRequestId(context)
    if (!id) return apiError(context, 400, 'INVALID_ARTICLE_ID', '記事idが不正です。')
    return context.json({ article: await repository.get(id) })
  })

  app.post('/articles', async (context) => {
    const denied = editorDenied(context, options.authorizeEditor)
    if (denied) return denied
    const input = await readArticleJson(context.req.raw)
    if (input instanceof Response) return input
    return context.json({ article: await repository.create(input) }, 201)
  })

  app.put('/articles/:id', async (context) => {
    const denied = editorDenied(context, options.authorizeEditor)
    if (denied) return denied
    const id = parseRequestId(context)
    if (!id) return apiError(context, 400, 'INVALID_ARTICLE_ID', '記事idが不正です。')
    const input = await readArticleJson(context.req.raw)
    if (input instanceof Response) return input
    return context.json({ article: await repository.replace(id, input) })
  })

  app.notFound((context) => apiError(context, 404, 'NOT_FOUND', '見つかりません。'))
  app.onError((caught, context) => {
    if (caught instanceof ArticleNotFoundError) return apiError(context, 404, 'ARTICLE_NOT_FOUND', '記事が見つかりません。')
    if (caught instanceof InvalidArticleIdError) return apiError(context, 400, 'INVALID_ARTICLE_ID', '記事idが不正です。')
    if (caught instanceof ArticleConflictError) return apiError(context, 409, 'ARTICLE_EXISTS', '同じidの記事がすでに存在します。')
    if (caught instanceof ArticleDataError) return apiError(context, 500, 'ARTICLE_DATA_INVALID', '記事データを読み込めません。')
    console.error(caught)
    return apiError(context, 500, 'INTERNAL_ERROR', 'サーバーエラーが発生しました。')
  })

  return app
}

function parseRequestId(context: Context) {
  const parsed = articleIdSchema.safeParse(context.req.param('id'))
  return parsed.success ? parsed.data : undefined
}

function editorDenied(context: Context, authorizeEditor: ArticleApiOptions['authorizeEditor']) {
  if (!authorizeEditor) return apiError(context, 403, 'EDITOR_DISABLED', 'この公開環境では編集できません。')
  if (!authorizeEditor(context)) return apiError(context, 401, 'EDITOR_UNAUTHORIZED', '編集権限がありません。')
  return undefined
}

async function readArticleJson(request: Request): Promise<ArticleInput | Response> {
  const mediaType = request.headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase()
  if (mediaType !== 'application/json') return responseError(415, 'UNSUPPORTED_MEDIA_TYPE', 'application/json を指定してください。')
  const contentLength = request.headers.get('content-length')
  if (contentLength && (!/^\d+$/.test(contentLength) || Number(contentLength) > maxJsonBytes)) return responseError(413, 'PAYLOAD_TOO_LARGE', '本文が大きすぎます。')
  const bytes = await readBodyWithinLimit(request)
  if (!bytes) return responseError(413, 'PAYLOAD_TOO_LARGE', '本文が大きすぎます。')
  try {
    const parsed = articleInputSchema.safeParse(JSON.parse(new TextDecoder().decode(bytes)))
    return parsed.success ? parsed.data : responseError(400, 'VALIDATION_ERROR', '記事データが不正です。')
  } catch {
    return responseError(400, 'INVALID_JSON', 'JSONを解析できません。')
  }
}

async function readBodyWithinLimit(request: Request): Promise<Uint8Array | undefined> {
  if (!request.body) return new Uint8Array()
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > maxJsonBytes) {
        await reader.cancel()
        return undefined
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }

  const result = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) {
    result.set(chunk, offset)
    offset += chunk.byteLength
  }
  return result
}

function apiError(context: Context, status: 400 | 401 | 403 | 404 | 409 | 422 | 500 | 503, code: string, message: string) {
  return context.json({ error: { code, message } }, status)
}

function responseError(status: 400 | 413 | 415, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status })
}
