import assert from 'node:assert/strict'
import test from 'node:test'

import { extractSummitNote, markdownBlocks, markdownInlineParts } from './markdown.js'

test('keeps source HTML as text and only accepts http(s) Markdown links', () => {
  assert.deepEqual(markdownInlineParts('<img src=x onerror=alert(1)> [安全](https://example.com/a)'), [
    { type: 'text', value: '<img src=x onerror=alert(1)> ' },
    { type: 'link', label: '安全', href: 'https://example.com/a' },
  ])
  assert.deepEqual(markdownInlineParts('[危険](javascript:alert(1))'), [
    { type: 'text', value: '[危険](javascript:alert(1))' },
  ])
})

test('moves only the summit note quote into the reader ending', () => {
  const blocks = markdownBlocks('本文\n\n> 山頂からひとこと\n> 一息ついて、帰り道も楽しもう。\n\n> 引用元のメモ')
  assert.deepEqual(extractSummitNote(blocks), {
    note: '一息ついて、帰り道も楽しもう。',
    content: [
      { type: 'paragraph', value: '本文' },
      { type: 'quote', value: '引用元のメモ' },
    ],
  })
})

test('normalizes line endings and recognizes headings without changing paragraph text', () => {
  assert.deepEqual(markdownBlocks('## 見出し\r\n\r\n本文\r\n改行\n\n### 小見出し'), [
    { type: 'heading2', value: '見出し' },
    { type: 'paragraph', value: '本文\n改行' },
    { type: 'heading3', value: '小見出し' },
  ])
})

test('only renders secure Markdown images and handles a summit-note quote safely', () => {
  assert.deepEqual(
    markdownBlocks(
      '![雲海](https://images.example/cloud.jpg)\n\n> 山頂からひとこと\n> 足元を確かめて歩きます。',
    ),
    [
      { type: 'image', alt: '雲海', src: 'https://images.example/cloud.jpg' },
      { type: 'quote', value: '山頂からひとこと\n足元を確かめて歩きます。' },
    ],
  )
  assert.deepEqual(markdownBlocks('![危険](javascript:alert(1))'), [
    { type: 'paragraph', value: '![危険](javascript:alert(1))' },
  ])
})
