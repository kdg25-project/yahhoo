import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { createApp } from './app.js'
import { ArticleDataError, MdxArticleRepository } from './article-repository.js'
import { WeatherUnavailableError } from './weather.js'

const draftArticle = {
  id: 'qa-fixture-article',
  title: 'QA用の記事下書き',
  category: 'season' as const,
  publishedAt: '2026-12-09T09:00:00+09:00',
  thumbnail: '/images/qa-fixture.jpg',
  photoCredit: 'QA fixture',
  isSatire: false,
  source: { label: 'editorial' as const },
  isSafetyNotice: false,
  mountain: { name: 'QA Mountain' },
  body: 'QA fixture only. This MDX body is stored as inert text.',
}

async function createFixture() {
  const directory = await mkdtemp(join(tmpdir(), 'yahhoo-api-'))
  const repository = new MdxArticleRepository(directory)
  const app = createApp({ repository, editorToken: 'test-editor-token' })
  return { app, repository, directory }
}

test('article API persists validated MDX and only enables edits with its server token', async (context) => {
  const { app, directory } = await createFixture()
  context.after(() => rm(directory, { recursive: true, force: true }))

  const categories = await app.request('/api/categories')
  assert.equal(categories.status, 200)
  assert.equal((await categories.json()).categories.length, 7)

  const disabled = await app.request('/api/articles', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(draftArticle) })
  assert.equal(disabled.status, 401)

  const created = await app.request('/api/articles', {
    method: 'POST',
    headers: { authorization: 'Bearer test-editor-token', 'content-type': 'application/json' },
    body: JSON.stringify(draftArticle),
  })
  assert.equal(created.status, 201)
  assert.equal((await created.json()).article.source.label, 'editorial')

  const written = await readFile(join(directory, 'qa-fixture-article.mdx'), 'utf8')
  assert.match(written, /^---\n/)
  assert.match(written, /QA fixture only/)

  const duplicate = await app.request('/api/articles', {
    method: 'POST',
    headers: { authorization: 'Bearer test-editor-token', 'content-type': 'application/json' },
    body: JSON.stringify(draftArticle),
  })
  assert.equal(duplicate.status, 409)

  const listing = await app.request('/api/articles?category=season&q=QA')
  const listJson = await listing.json()
  assert.equal(listing.status, 200)
  assert.equal(listJson.articles.length, 1)
  assert.equal('body' in listJson.articles[0], false)

  const detail = await app.request('/api/articles/qa-fixture-article')
  assert.equal(detail.status, 200)
  assert.equal((await detail.json()).article.body, draftArticle.body)
})

test('article API rejects malformed input and reports weather availability safely', async (context) => {
  const { app, repository, directory } = await createFixture()
  context.after(() => rm(directory, { recursive: true, force: true }))
  await repository.create(draftArticle)

  const malformed = await app.request('/api/articles', {
    method: 'POST',
    headers: { authorization: 'Bearer test-editor-token', 'content-type': 'application/json' },
    body: JSON.stringify({ ...draftArticle, id: 'Bad_ID', body: '   ' }),
  })
  assert.equal(malformed.status, 400)

  const oversizedStream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array(256 * 1024 + 1))
      controller.close()
    },
  })
  const oversized = await app.request(new Request('http://localhost/api/articles', {
    method: 'POST',
    headers: { authorization: 'Bearer test-editor-token', 'content-type': 'application/json' },
    body: oversizedStream,
    duplex: 'half',
  } as RequestInit))
  assert.equal(oversized.status, 413)

  const noCoordinates = await app.request('/api/articles/qa-fixture-article/weather')
  assert.equal(noCoordinates.status, 422)
  assert.equal((await noCoordinates.json()).error.code, 'WEATHER_COORDINATES_REQUIRED')

  const unavailableApp = createApp({
    repository,
    editorToken: 'test-editor-token',
    weatherService: async () => { throw new WeatherUnavailableError('unavailable') },
  })
  const withCoordinates = { ...draftArticle, id: 'qa-weather-fixture', mountain: { name: 'QA Mountain', latitude: 35.1, longitude: 138.7 } }
  await repository.create(withCoordinates)
  const unavailable = await unavailableApp.request('/api/articles/qa-weather-fixture/weather')
  assert.equal(unavailable.status, 503)
  assert.equal((await unavailable.json()).error.code, 'WEATHER_UNAVAILABLE')
})

test('repository rejects language-qualified or invalid YAML front matter', async (context) => {
  const directory = await mkdtemp(join(tmpdir(), 'yahhoo-mdx-'))
  context.after(() => rm(directory, { recursive: true, force: true }))
  const repository = new MdxArticleRepository(directory)
  await writeFile(join(directory, 'qa-invalid.mdx'), '---js\nmodule.exports = {}\n---\nNever evaluate this.', 'utf8')
  await assert.rejects(() => repository.get('qa-invalid'), ArticleDataError)
})
