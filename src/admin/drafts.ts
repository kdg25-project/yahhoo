import type { ArticleFormValues } from './article-form'

const prefix = 'yahhoo:article-draft:'

export type StoredDraft = { key: string; values: ArticleFormValues; savedAt: string }

export function draftKey(articleId?: string) {
  return articleId === undefined ? `${prefix}__new__` : `${prefix}article:${articleId}`
}

export function draftTarget(draft: StoredDraft) {
  const encoded = draft.key.slice(prefix.length)
  if (encoded === '__new__' || encoded === 'new') return undefined
  return encoded.startsWith('article:') ? encoded.slice('article:'.length) : encoded
}

export function writeDraft(articleId: string | undefined, values: ArticleFormValues) {
  localStorage.setItem(draftKey(articleId), JSON.stringify({ values, savedAt: new Date().toISOString() }))
}

export function readDraft(articleId?: string): StoredDraft | undefined {
  const key = draftKey(articleId)
  const legacyKey = `${prefix}${articleId ?? 'new'}`
  const raw = localStorage.getItem(key) ?? localStorage.getItem(legacyKey)
  if (!raw) return undefined
  const parsed = JSON.parse(raw) as StoredDraft | ArticleFormValues
  const savedKey = localStorage.getItem(key) ? key : legacyKey
  if ('values' in parsed && 'savedAt' in parsed)
    return { key: savedKey, values: parsed.values, savedAt: parsed.savedAt }
  return { key: savedKey, values: parsed, savedAt: '' }
}

export function removeDraft(articleId?: string) {
  localStorage.removeItem(draftKey(articleId))
  localStorage.removeItem(`${prefix}${articleId ?? 'new'}`)
}

export function listDrafts(): StoredDraft[] {
  const drafts: StoredDraft[] = []
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index)
    if (!key?.startsWith(prefix)) continue
    try {
      const raw = localStorage.getItem(key)
      if (!raw) continue
      const parsed = JSON.parse(raw) as StoredDraft | ArticleFormValues
      const values = 'values' in parsed ? parsed.values : parsed
      drafts.push({ key, values, savedAt: 'savedAt' in parsed ? parsed.savedAt : '' })
    } catch {
      /* Ignore a stale or malformed browser draft. */
    }
  }
  return drafts.sort((left, right) => right.savedAt.localeCompare(left.savedAt))
}
