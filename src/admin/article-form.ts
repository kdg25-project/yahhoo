import type { Article, ArticleInput } from '../server/article-schema'

export type ArticleFormValues = {
  id: string
  title: string
  category: ArticleInput['category']
  publishedAt: string
  publishedAtOriginal: string
  thumbnail: string
  photoCredit: string
  body: string
  author: string
  sourceLabel: ArticleInput['source']['label']
  sourceUrl: string
  isSatire: boolean
  isSafetyNotice: boolean
  tags: string
  mountainEnabled: boolean
  mountainName: string
  latitude: string
  longitude: string
  elevationMeters: string
  difficulty: '' | 'beginner' | 'intermediate'
  durationMinutes: string
  bestSeason: string
}

export function newArticleValues(): ArticleFormValues {
  return {
    id: '',
    title: '',
    category: 'condition',
    publishedAt: formatDateTime(new Date()),
    publishedAtOriginal: '',
    thumbnail: '/images/article-placeholder.png',
    photoCredit: 'イラスト：やっほー！編集部',
    body: '',
    author: '',
    sourceLabel: 'editorial',
    sourceUrl: '',
    isSatire: false,
    isSafetyNotice: false,
    tags: '',
    mountainEnabled: false,
    mountainName: '',
    latitude: '',
    longitude: '',
    elevationMeters: '',
    difficulty: '',
    durationMinutes: '',
    bestSeason: '',
  }
}

export function articleToFormValues(article: Article): ArticleFormValues {
  return {
    id: article.id,
    title: article.title,
    category: article.category,
    publishedAt: formatDateTime(new Date(article.publishedAt)),
    publishedAtOriginal: article.publishedAt,
    thumbnail: article.thumbnail,
    photoCredit: article.photoCredit,
    body: article.body,
    author: article.author ?? '',
    sourceLabel: article.source.label,
    sourceUrl: article.source.url ?? '',
    isSatire: article.isSatire,
    isSafetyNotice: article.isSafetyNotice,
    tags: article.tags?.join(', ') ?? '',
    mountainEnabled: Boolean(article.mountain),
    mountainName: article.mountain?.name ?? '',
    latitude: valueOrEmpty(article.mountain?.latitude),
    longitude: valueOrEmpty(article.mountain?.longitude),
    elevationMeters: valueOrEmpty(article.mountain?.elevationMeters),
    difficulty: article.difficulty ?? '',
    durationMinutes: valueOrEmpty(article.durationMinutes),
    bestSeason: article.bestSeason ?? '',
  }
}

export function formValuesToArticle(values: ArticleFormValues): ArticleInput {
  const source = values.sourceUrl.trim()
    ? { label: values.sourceLabel, url: values.sourceUrl.trim() }
    : { label: values.sourceLabel }
  return {
    id: values.id.trim(),
    title: values.title.trim(),
    category: values.category,
    publishedAt: values.publishedAtOriginal || new Date(values.publishedAt).toISOString(),
    thumbnail: values.thumbnail.trim(),
    photoCredit: values.photoCredit.trim(),
    body: values.body,
    isSatire: values.isSatire,
    isSafetyNotice: values.isSafetyNotice,
    source,
    ...(values.author.trim() ? { author: values.author.trim() } : {}),
    ...(values.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean).length
      ? {
          tags: values.tags
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
        }
      : {}),
    ...(values.difficulty ? { difficulty: values.difficulty } : {}),
    ...(values.bestSeason.trim() ? { bestSeason: values.bestSeason.trim() } : {}),
    ...(values.durationMinutes.trim() ? { durationMinutes: Number(values.durationMinutes) } : {}),
    ...(values.mountainEnabled
      ? {
          mountain: {
            name: values.mountainName.trim(),
            ...(values.latitude.trim() ? { latitude: Number(values.latitude) } : {}),
            ...(values.longitude.trim() ? { longitude: Number(values.longitude) } : {}),
            ...(values.elevationMeters.trim() ? { elevationMeters: Number(values.elevationMeters) } : {}),
          },
        }
      : {}),
  }
}

function valueOrEmpty(value: number | undefined) {
  return value === undefined ? '' : String(value)
}

function formatDateTime(value: Date) {
  const offset = value.getTimezoneOffset() * 60_000
  return new Date(value.getTime() - offset).toISOString().slice(0, 16)
}
