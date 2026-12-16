import type { Article, ArticleInput, ArticleSummary } from '../server/article-schema'

type ApiFailure = Error & { status?: number }

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  const body = (await response.json().catch(() => undefined)) as { error?: { message?: string } } | undefined
  if (!response.ok) {
    const error = new Error(body?.error?.message ?? '通信に失敗しました。') as ApiFailure
    error.status = response.status
    throw error
  }
  return body as T
}

export async function fetchArticles() {
  return (await request<{ articles: ArticleSummary[] }>('/api/articles')).articles
}

export async function fetchArticle(id: string) {
  return (await request<{ article: Article }>(`/api/articles/${encodeURIComponent(id)}`)).article
}

export async function saveArticle(article: ArticleInput, token: string, existingId?: string) {
  const path = existingId ? `/api/articles/${encodeURIComponent(existingId)}` : '/api/articles'
  const method = existingId ? 'PUT' : 'POST'
  return (
    await request<{ article: Article }>(path, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(article),
    })
  ).article
}
