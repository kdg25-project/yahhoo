import { z } from 'zod'

import { categories, type CategoryId } from '../lib/categories.js'

const categoryIds = categories.map((category) => category.id) as [CategoryId, ...CategoryId[]]
const articleIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const httpUrl = z.string().url().refine((value) => /^https?:\/\//i.test(value), 'HTTP(S) URLを指定してください。')
const httpsUrl = z.string().url().refine((value) => /^https:\/\//i.test(value), 'HTTPS URLを指定してください。')
const assetPath = z.string().min(1).max(500).refine(
  (value) => (/^https?:\/\//i.test(value) || (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\'))),
  'サムネイルはサイト内パスまたはHTTP(S) URLを指定してください。',
)

export const articleIdSchema = z.string().regex(articleIdPattern, 'id は小文字の kebab-case で指定してください。').max(100)

const sourceSchema = z.object({
  label: z.enum(['official', 'experience', 'editorial']),
  url: httpUrl.optional(),
}).superRefine((source, context) => {
  if (source.label === 'official' && !source.url) {
    context.addIssue({ code: 'custom', path: ['url'], message: '公式情報には出典URLが必要です。' })
  }
  if (source.label === 'official' && source.url && !httpsUrl.safeParse(source.url).success) {
    context.addIssue({ code: 'custom', path: ['url'], message: '公式情報にはHTTPS URLが必要です。' })
  }
})

const mountainSchema = z.object({
  name: z.string().trim().min(1).max(120),
  latitude: z.number().finite().gte(-90).lte(90).optional(),
  longitude: z.number().finite().gte(-180).lte(180).optional(),
  elevationMeters: z.number().finite().gte(-500).lte(10_000).optional(),
}).strict().superRefine((mountain, context) => {
  if ((mountain.latitude === undefined) !== (mountain.longitude === undefined)) {
    context.addIssue({ code: 'custom', message: '緯度と経度は両方指定してください。' })
  }
})

export const articleMetadataSchema = z.object({
  id: articleIdSchema,
  title: z.string().trim().min(1).max(180),
  category: z.enum(categoryIds),
  publishedAt: z.string().datetime({ offset: true }),
  thumbnail: assetPath,
  photoCredit: z.string().trim().min(1).max(180),
  isSatire: z.boolean(),
  mountain: mountainSchema.optional(),
  difficulty: z.enum(['beginner', 'intermediate']).optional(),
  bestSeason: z.string().trim().min(1).max(100).optional(),
  author: z.string().trim().min(1).max(100).optional(),
  source: sourceSchema.default({ label: 'editorial' }),
  isSafetyNotice: z.boolean().default(false),
  durationMinutes: z.number().int().positive().max(100_000).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
}).strict().superRefine((article, context) => {
  if (article.isSafetyNotice && article.source.label !== 'official') {
    context.addIssue({ code: 'custom', path: ['source', 'label'], message: '安全情報の出典は公式情報にしてください。' })
  }
})

export const articleInputSchema = articleMetadataSchema.extend({
  body: z.string().min(1).max(120_000).refine((value) => value.trim().length > 0, '本文を入力してください。'),
}).strict()

export type ArticleMetadata = z.infer<typeof articleMetadataSchema>
export type ArticleInput = z.infer<typeof articleInputSchema>
export type ArticleSummary = ArticleMetadata
export type Article = ArticleMetadata & { body: string }

export function isCategoryId(value: string): value is CategoryId {
  return categoryIds.includes(value as CategoryId)
}
