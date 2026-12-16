import assert from 'node:assert/strict'
import test from 'node:test'

import { groupLocatedArticles } from './ArticleMapData.js'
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
