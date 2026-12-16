import { Link, createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { fetchArticles } from '../../admin/article-api'
import { AdminShell } from '../../admin/AdminShell'
import { draftTarget, listDrafts, removeDraft, type StoredDraft } from '../../admin/drafts'
import type { ArticleSummary } from '../../server/article-schema'
import { ArticleImage } from '../../illustrations/ArticleImage'

export const Route = createFileRoute('/admin/')({ component: AdminIndexPage })

function AdminIndexPage() {
  const [articles, setArticles] = useState<ArticleSummary[]>([])
  const [drafts, setDrafts] = useState<StoredDraft[]>([])
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [draftToDelete, setDraftToDelete] = useState<StoredDraft | null>(null)
  const deleteDialog = useRef<HTMLDialogElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setArticles(await fetchArticles())
      setDrafts(listDrafts())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '記事を読み込めませんでした。')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const visibleArticles = useMemo(() => (filter === 'draft' ? [] : articles), [articles, filter])
  const visibleDrafts = useMemo(() => (filter === 'published' ? [] : drafts), [drafts, filter])

  function deleteDraft(draft: StoredDraft) {
    try {
      removeDraft(draftTarget(draft))
      setDrafts(listDrafts())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '下書きを削除できませんでした。')
    }
  }

  return (
    <AdminShell>
      <div className="admin-title-row">
        <h1 className="admin-title">記事管理一覧</h1>
        <Link className="admin-button" to="/admin/new">
          ＋ 新規投稿
        </Link>
      </div>
      <div className="admin-counts" aria-label="記事件数">
        <div className="admin-count">
          公開中<strong>{articles.length}</strong>
        </div>
        <div className="admin-count">
          下書き<strong>{drafts.length}</strong>
        </div>
      </div>
      <div className="admin-filter" aria-label="記事の絞り込み">
        <button
          className={filter === 'all' ? 'is-active' : ''}
          type="button"
          onClick={() => setFilter('all')}
        >
          すべて
        </button>
        <button
          className={filter === 'published' ? 'is-active' : ''}
          type="button"
          onClick={() => setFilter('published')}
        >
          公開中
        </button>
        <button
          className={filter === 'draft' ? 'is-active' : ''}
          type="button"
          onClick={() => setFilter('draft')}
        >
          下書き
        </button>
      </div>
      {error ? (
        <div className="admin-notice admin-error" role="alert">
          {error}
          <button className="admin-button is-secondary" type="button" onClick={() => void load()}>
            再試行
          </button>
        </div>
      ) : null}
      {loading ? (
        <p className="admin-empty" aria-live="polite">
          記事を読み込んでいます…
        </p>
      ) : null}
      {!loading && !error && visibleArticles.length === 0 && visibleDrafts.length === 0 ? (
        <p className="admin-empty">該当する記事はありません。</p>
      ) : null}
      <div className="admin-list">
        {visibleArticles.map((article) => (
          <article className="admin-list-item" key={article.id}>
            <ArticleImage article={article} className="admin-thumb" />
            <div>
              <h2>{article.title}</h2>
              <p className="admin-meta">
                {categoryLabel(article.category)}　{formatArticleDate(article.publishedAt)}　
                <span className="admin-status">公開中</span>
              </p>
            </div>
            <Link className="admin-edit-link" to="/admin/edit/$articleId" params={{ articleId: article.id }}>
              編集
            </Link>
          </article>
        ))}
        {visibleDrafts.map((draft) => {
          const draftId = draftTarget(draft)
          return (
            <article className="admin-list-item" key={draft.key}>
              <ArticleImage
                article={{
                  id: draft.values.id || 'new',
                  thumbnail: draft.values.thumbnail || '/images/article-placeholder.png',
                  category: draft.values.category,
                }}
                className="admin-thumb"
              />
              <div>
                <h2>{draft.values.title || '無題の下書き'}</h2>
                <p className="admin-meta">
                  {categoryLabel(draft.values.category)}　
                  <span className="admin-status is-draft">下書き</span>
                </p>
              </div>
              {draftId === undefined ? (
                <Link className="admin-edit-link" to="/admin/new">
                  再開
                </Link>
              ) : (
                <Link className="admin-edit-link" to="/admin/edit/$articleId" params={{ articleId: draftId }}>
                  再開
                </Link>
              )}
              <button
                className="admin-edit-link"
                type="button"
                onClick={() => {
                  setDraftToDelete(draft)
                  deleteDialog.current?.showModal()
                }}
              >
                削除
              </button>
            </article>
          )
        })}
      </div>
      <dialog ref={deleteDialog} className="admin-dialog" onClose={() => setDraftToDelete(null)}>
        <div className="admin-dialog-content">
          <h2>この下書きを削除しますか？</h2>
          <p>「{draftToDelete?.values.title || '無題の下書き'}」</p>
          <p>削除すると元に戻せません。</p>
          <div className="admin-dialog-actions">
            <button
              className="admin-button is-secondary"
              type="button"
              onClick={() => deleteDialog.current?.close()}
            >
              キャンセル
            </button>
            <button
              className="admin-button is-danger"
              type="button"
              onClick={() => {
                if (draftToDelete) deleteDraft(draftToDelete)
                deleteDialog.current?.close()
              }}
            >
              削除する
            </button>
          </div>
        </div>
      </dialog>
    </AdminShell>
  )
}

function formatArticleDate(value: string) {
  return new Intl.DateTimeFormat('ja-JP', { month: 'numeric', day: 'numeric' }).format(new Date(value))
}

function categoryLabel(value: ArticleSummary['category']) {
  return {
    condition: '山のいま',
    season: '季節のやま',
    beginner: 'はじめての山',
    meal: '山めし',
    gear: 'ギア部',
    'after-hike': '下山後のおたのしみ',
    rumor: '山のうわさ',
  }[value]
}
