import assert from 'node:assert/strict'
import test from 'node:test'

import type { Article } from '../server/article-schema.js'
import { articleToFormValues, formValuesToArticle } from './article-form.js'

test('編集フォームの往復で記事の属性と本文を保持する', () => {
  const article: Article = {
    id: 'mountain-test',
    title: '本文を壊さない',
    category: 'condition',
    publishedAt: '2026-12-16T09:00:00+09:00',
    thumbnail: '/images/article-placeholder.png',
    photoCredit: '撮影者',
    body: '# 見出し\n\n本文\n',
    isSatire: false,
    isSafetyNotice: true,
    author: '編集部',
    source: { label: 'official', url: 'https://example.com/source' },
    tags: ['天気', '確認'],
    difficulty: 'intermediate',
    bestSeason: '夏',
    durationMinutes: 240,
    mountain: { name: '赤岳', latitude: 35.9708, longitude: 138.3708, elevationMeters: 2899 },
  }
  const restored = formValuesToArticle(articleToFormValues(article))
  assert.deepEqual(restored, article)
})
