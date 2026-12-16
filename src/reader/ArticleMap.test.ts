import assert from 'node:assert/strict'
import test from 'node:test'

import { clusterNearbyPinGroups, groupLocatedArticles } from './ArticleMapData.js'
import type { ArticleSummary } from '../server/article-schema.js'

const base = {
  category: 'condition' as const,
  publishedAt: '2026-12-16T09:00:00+09:00',
  thumbnail: '/images/article-placeholder.png',
  photoCredit: '編集部',
  isSatire: false,
  isSafetyNotice: false,
  source: { label: 'editorial' as const },
}

test('groups articles at the same mountain coordinate and ignores articles without a full coordinate', () => {
  const articles: ArticleSummary[] = [
    { ...base, id: 'takao-one', title: '高尾山 その1', mountain: { name: '高尾山', latitude: 35.625278, longitude: 139.243611 } },
    { ...base, id: 'takao-two', title: '高尾山 その2', mountain: { name: '高尾山', latitude: 35.625278, longitude: 139.243611 } },
    { ...base, id: 'no-location', title: '場所のない記事', mountain: { name: '場所なし' } },
  ]

  assert.deepEqual(groupLocatedArticles(articles), [
    {
      id: '35.625278:139.243611',
      latitude: 35.625278,
      longitude: 139.243611,
      mountainName: '高尾山',
      articles: [articles[0], articles[1]],
    },
  ])
})

test('clusters nearby mountains at a wide zoom and keeps individual mountains at a detailed zoom', () => {
  const articles: ArticleSummary[] = [
    { ...base, id: 'north-one', title: '北の山', mountain: { name: '北の山', latitude: 36, longitude: 138 } },
    { ...base, id: 'north-two', title: '北の峰', mountain: { name: '北の峰', latitude: 36.03, longitude: 138.03 } },
    { ...base, id: 'south', title: '南の山', mountain: { name: '南の山', latitude: 31, longitude: 131 } },
  ]
  const groups = groupLocatedArticles(articles)

  const wideClusters = clusterNearbyPinGroups(groups, 4)
  assert.equal(wideClusters.length, 2)
  assert.deepEqual(wideClusters.find((cluster) => cluster.groups.length === 2)?.groups.map((group) => group.mountainName), ['北の山', '北の峰'])

  const detailedClusters = clusterNearbyPinGroups(groups, 14)
  assert.equal(detailedClusters.length, 3)
  assert.ok(detailedClusters.every((cluster) => cluster.groups.length === 1))
})
