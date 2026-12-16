import type { ArticleSummary } from '../server/article-schema'

export type MapPinGroup = {
  id: string
  latitude: number
  longitude: number
  mountainName: string
  articles: ArticleSummary[]
}

export type MapPinCluster = {
  id: string
  latitude: number
  longitude: number
  groups: MapPinGroup[]
  south: number
  west: number
  north: number
  east: number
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

/**
 * Keeps nearby pins readable on a country-wide map without a clustering dependency.
 * Leaflet uses the same Web Mercator projection for its standard tile layer.
 */
export function clusterNearbyPinGroups(groups: readonly MapPinGroup[], zoom: number, gridSize = 72): MapPinCluster[] {
  const buckets = new Map<string, MapPinGroup[]>()
  const scale = 256 * 2 ** zoom

  for (const group of groups) {
    const point = projectToWorldPixels(group.latitude, group.longitude, scale)
    // Nearby summits can remain only a few screen pixels apart well past a
    // country-wide zoom. At level 14 every registered summit gets its own pin.
    const key = zoom >= 14 ? group.id : `${Math.floor(point.x / gridSize)}:${Math.floor(point.y / gridSize)}`
    const bucket = buckets.get(key)
    if (bucket) bucket.push(group)
    else buckets.set(key, [group])
  }

  return [...buckets.entries()].map(([key, clusterGroups]) => {
    const latitude = clusterGroups.reduce((sum, group) => sum + group.latitude, 0) / clusterGroups.length
    const longitude = clusterGroups.reduce((sum, group) => sum + group.longitude, 0) / clusterGroups.length
    return {
      id: `cluster:${zoom}:${key}`,
      latitude,
      longitude,
      groups: clusterGroups,
      south: Math.min(...clusterGroups.map((group) => group.latitude)),
      west: Math.min(...clusterGroups.map((group) => group.longitude)),
      north: Math.max(...clusterGroups.map((group) => group.latitude)),
      east: Math.max(...clusterGroups.map((group) => group.longitude)),
    }
  })
}

function projectToWorldPixels(latitude: number, longitude: number, scale: number) {
  const latitudeRadians = Math.max(-85.05112878, Math.min(85.05112878, latitude)) * Math.PI / 180
  return {
    x: (longitude + 180) / 360 * scale,
    y: (1 - Math.asinh(Math.tan(latitudeRadians)) / Math.PI) / 2 * scale,
  }
}
