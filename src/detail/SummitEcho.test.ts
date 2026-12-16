import assert from 'node:assert/strict'
import test from 'node:test'

import { summitNoteFor } from './summit-notes.js'

test('uses an explicit summit note before the article and category defaults', () => {
  const article = { id: 'condition-forecast-check', category: 'condition' as const }
  assert.equal(summitNoteFor(article, '  明日の空も確認します。  '), '明日の空も確認します。')
  assert.equal(summitNoteFor(article), '空の様子は変わります。出発前にもう一度、最新の予報を見てください。')
  assert.equal(
    summitNoteFor({ id: 'new-article', category: 'gear' }),
    '使いやすい道具を選ぶ時間も、山へ向かう楽しみのひとつです。',
  )
})
