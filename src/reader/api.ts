import { useCallback, useEffect, useState } from 'react'

import type { ArticleSummary } from '../server/article-schema'

type ArticleFilters = {
  category?: string
  query?: string
}

type ArticleListState = {
  articles: ArticleSummary[]
  loading: boolean
  error: string | null
}

function articleListUrl(filters: ArticleFilters) {
  const search = new URLSearchParams()
  if (filters.category) search.set('category', filters.category)
  if (filters.query?.trim()) search.set('q', filters.query.trim())
  const suffix = search.toString()
  return `/api/articles${suffix ? `?${suffix}` : ''}`
}

export function useArticles(filters: ArticleFilters = {}) {
  const [state, setState] = useState<ArticleListState>({ articles: [], loading: true, error: null })
  const [retryCount, setRetryCount] = useState(0)
  const category = filters.category ?? ''
  const query = filters.query?.trim() ?? ''

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setState((current) => ({ ...current, loading: true, error: null }))

    void fetch(articleListUrl({ category, query }), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('記事を読み込めませんでした。')
        return response.json() as Promise<{ articles: ArticleSummary[] }>
      })
      .then(({ articles }) => {
        if (active) setState({ articles, loading: false, error: null })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        if (active)
          setState({
            articles: [],
            loading: false,
            error: '記事を読み込めませんでした。通信状況を確認して再試行してください。',
          })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [category, query, retryCount])

  const reload = useCallback(() => setRetryCount((current) => current + 1), [])

  return { ...state, reload }
}

export function formatPublishedDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('ja-JP', {
    month: 'numeric',
    day: 'numeric',
    timeZone: 'Asia/Tokyo',
  }).format(date)
}
