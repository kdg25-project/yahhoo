import assert from 'node:assert/strict'
import test from 'node:test'

import { MdxArticleRepository } from '../server/article-repository.js'
import worker from './index.js'

test('Worker bundles the current validated MDX articles with the same search and order', async () => {
  const repository = new MdxArticleRepository('content/articles')
  const response = await worker.request('https://example.test/api/articles')
  assert.equal(response.status, 200)
  const { articles } = await response.json()
  assert.deepEqual(articles, await repository.list())

  const searched = await worker.request('https://example.test/api/articles?category=season&q=%E6%9C%9D')
  assert.equal(searched.status, 200)
  assert.deepEqual((await searched.json()).articles, await repository.list({ category: 'season', query: '朝' }))
})

test('Worker keeps all article mutations disabled even when a bearer token is supplied', async () => {
  const headers = { authorization: 'Bearer a-token-that-must-not-enable-edits', 'content-type': 'application/json' }
  const body = JSON.stringify({})

  const created = await worker.request('https://example.test/api/articles', { method: 'POST', headers, body })
  assert.equal(created.status, 403)
  assert.equal((await created.json()).error.code, 'EDITOR_DISABLED')

  const updated = await worker.request('https://example.test/api/articles/season-sunrise', { method: 'PUT', headers, body })
  assert.equal(updated.status, 403)
  assert.equal((await updated.json()).error.code, 'EDITOR_DISABLED')
})
