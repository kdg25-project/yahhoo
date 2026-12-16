import assert from 'node:assert/strict'
import test from 'node:test'

import type { Article } from './article-schema.js'
import { toArticleSummaries } from './article-store.js'

const articles: Article[] = [
  {
    id: 'takao-editorial', title: '高尾山の自然を読む', category: 'season', publishedAt: '2026-12-16T09:00:00+09:00',
    thumbnail: '/images/article-placeholder.png', photoCredit: '編集部', isSatire: false, isSafetyNotice: false,
    mountain: { name: '高尾山' }, source: { label: 'editorial' }, tags: ['東京都', 'たかおさん', '自然'], body: '本文',
  },
  {
    id: 'fuji-official', title: '富士山の資料を読む', category: 'condition', publishedAt: '2026-12-15T09:00:00+09:00',
    thumbnail: '/images/article-placeholder.png', photoCredit: '編集部', isSatire: false, isSafetyNotice: false,
    mountain: { name: '富士山〈剣ヶ峯〉' }, source: { label: 'official', url: 'https://example.test/fuji' }, tags: ['山梨県', 'ふじさん'], body: '本文',
  },
]

test('searches title, mountain names, and tags with Japanese spelling normalization', () => {
  assert.deepEqual(toArticleSummaries(articles, { query: 'タカオサン' }).map((article) => article.id), ['takao-editorial'])
  assert.deepEqual(toArticleSummaries(articles, { query: '東京都' }).map((article) => article.id), ['takao-editorial'])
  assert.deepEqual(toArticleSummaries(articles, { query: '剣ケ峰' }).map((article) => article.id), ['fuji-official'])
  assert.deepEqual(toArticleSummaries(articles, { category: 'condition', query: 'ﾌｼﾞｻﾝ' }).map((article) => article.id), ['fuji-official'])
  assert.deepEqual(toArticleSummaries(articles, { category: 'season', query: 'ふじ' }), [])
})
