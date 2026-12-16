import type { ArticleSummary } from '../server/article-schema'

export type MapPinGroup = {
  id: string
  latitude: number
  longitude: number
  mountainName: string
  articles: ArticleSummary[]
}

export function groupLocatedArticles(articles: readonly ArticleSummary[]): MapPinGroup[] {
  const groups = new Map<string, MapPinGroup>()

  for (const article of articles) {
    const latitude = article.mountain?.latitude
    const longitude = article.mountain?.longitude
    if (typeof latitude !== 'number' || typeof longitude !== 'number') continue
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue

    const key = `${latitude}:${longitude}`
    const existing = groups.get(key)
    if (existing) {
      existing.articles.push(article)
      continue
    }

    groups.set(key, { id: key, latitude, longitude, mountainName: article.mountain?.name ?? '山の位置', articles: [article] })
  }

  return [...groups.values()].sort((left, right) => left.mountainName.localeCompare(right.mountainName, 'ja-JP'))
}
