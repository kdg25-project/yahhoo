import { timingSafeEqual } from 'node:crypto'

import { createArticleApi } from './article-api.js'
import { MdxArticleRepository, type ArticleRepository } from './article-repository.js'
import { createWeatherService } from './weather.js'

type WeatherService = ReturnType<typeof createWeatherService>

export interface AppOptions {
  repository?: ArticleRepository
  weatherService?: WeatherService
  editorToken?: string
}

/** Local Node.js API: MDX-backed and optionally editable with its server token. */
export function createApp(options: AppOptions = {}) {
  const editorToken = options.editorToken ?? process.env.YAHHOO_EDITOR_TOKEN
  return createArticleApi({
    repository: options.repository ?? new MdxArticleRepository(),
    weatherService: options.weatherService,
    authorizeEditor: editorToken ? (context) => {
      const token = context.req.header('authorization')?.match(/^Bearer (.+)$/i)?.[1]
      return Boolean(token && secureEquals(token, editorToken))
    } : undefined,
  })
}

function secureEquals(left: string, right: string) {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}
