import { useCallback, useEffect, useState } from 'react'

const storageKey = 'yahhoo:bookmark-ids'
let cachedBookmarkIds: string[] | undefined
const subscribers = new Set<(ids: string[]) => void>()

function readBookmarkIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
  } catch { return [] }
}

function getBookmarkIds() {
  cachedBookmarkIds ??= readBookmarkIds()
  return cachedBookmarkIds
}

function publishBookmarkIds(ids: string[]) {
  cachedBookmarkIds = ids
  try { window.localStorage.setItem(storageKey, JSON.stringify(ids)) } catch { /* Storage can be disabled. */ }
  subscribers.forEach((subscriber) => subscriber(ids))
}

export function useBookmarks() {
  const [ids, setIds] = useState<string[]>(getBookmarkIds)
  useEffect(() => {
    const subscriber = (next: string[]) => setIds(next)
    const updateFromAnotherTab = (event: StorageEvent) => {
      if (event.key !== storageKey) return
      cachedBookmarkIds = readBookmarkIds()
      subscribers.forEach((listener) => listener(cachedBookmarkIds!))
    }
    subscribers.add(subscriber)
    window.addEventListener('storage', updateFromAnotherTab)
    return () => { subscribers.delete(subscriber); window.removeEventListener('storage', updateFromAnotherTab) }
  }, [])
  const toggle = useCallback((id: string) => {
    const previous = getBookmarkIds()
    publishBookmarkIds(previous.includes(id) ? previous.filter((savedId) => savedId !== id) : [...previous, id])
  }, [])
  return { ids, toggle }
}
