import { useNavigate } from '@tanstack/react-router'
import { ChangeEvent, FormEvent, useCallback, useEffect, useRef, useState } from 'react'

import { fetchArticle, saveArticle } from './article-api'
import {
  articleToFormValues,
  formValuesToArticle,
  newArticleValues,
  type ArticleFormValues,
} from './article-form'
import { getEditorToken } from './editor-session'
import { readDraft, removeDraft, writeDraft } from './drafts'
import { consumeFlashNotice, setFlashNotice } from './flash-notice'
import { categories } from '../lib/categories'
import type { Article } from '../server/article-schema'
import { ArticleImage } from '../illustrations/ArticleImage'

export function ArticleEditor({ articleId }: { articleId?: string }) {
  const navigate = useNavigate()
  const [values, setValues] = useState<ArticleFormValues>(newArticleValues)
  const [loading, setLoading] = useState(Boolean(articleId))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(consumeFlashNotice)
  const [preview, setPreview] = useState<Article | null>(null)
  const confirmDialog = useRef<HTMLDialogElement>(null)
  const previewDialog = useRef<HTMLDialogElement>(null)
  const discardDialog = useRef<HTMLDialogElement>(null)
  const [draftAvailable, setDraftAvailable] = useState(false)
  const [draftResumed, setDraftResumed] = useState(false)

  const load = useCallback(async () => {
    if (!articleId) return
    setLoading(true)
    setError('')
    try {
      setValues(articleToFormValues(await fetchArticle(articleId)))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '記事を読み込めませんでした。')
    } finally {
      setLoading(false)
    }
  }, [articleId])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    try {
      setDraftAvailable(Boolean(readDraft(articleId)))
    } catch {
      setDraftAvailable(false)
    }
  }, [articleId])

  useEffect(() => {
    if (preview) previewDialog.current?.showModal()
  }, [preview])

  function update<Key extends keyof ArticleFormValues>(key: Key, value: ArticleFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }))
    setNotice('')
  }

  function saveDraft() {
    if (draftAvailable && !draftResumed) {
      setError('保存済みの下書きがあります。再開するか削除してから保存してください。')
      return
    }
    try {
      writeDraft(articleId, values)
      setDraftAvailable(true)
      setDraftResumed(true)
      setNotice('下書きをこのブラウザに保存しました。公開はしていません。')
    } catch {
      setError('このブラウザでは下書きを保存できませんでした。')
    }
  }

  function resumeDraft() {
    try {
      const draft = readDraft(articleId)
      if (!draft) return
      setValues(draft.values)
      setDraftResumed(true)
      setNotice('保存していた下書きを再開しました。')
    } catch {
      setError('下書きを読み込めませんでした。')
    }
  }

  function discardDraft() {
    try {
      removeDraft(articleId)
      setDraftAvailable(false)
      setDraftResumed(true)
      setNotice('下書きを削除しました。')
    } catch {
      setError('下書きを削除できませんでした。')
    }
  }

  function openPreview() {
    try {
      setPreview(formValuesToArticle(values))
    } catch {
      setError('プレビューには公開日時などの必須項目を入力してください。')
    }
  }

  function requestSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      formValuesToArticle(values)
      confirmDialog.current?.showModal()
    } catch {
      setError('必須項目を確認してください。')
    }
  }

  async function publish() {
    let article: Article
    try {
      article = formValuesToArticle(values)
    } catch {
      setError('入力内容を確認してください。')
      return
    }
    const token = getEditorToken()
    if (!token) {
      confirmDialog.current?.close()
      setError('編集トークンがありません。ログインし直してください。')
      return
    }
    setSaving(true)
    setError('')
    try {
      const saved = await saveArticle(article, token, articleId)
      if (draftResumed) {
        try {
          removeDraft(articleId)
        } catch {
          /* published data is already safely saved on the server */
        }
        setDraftAvailable(false)
      }
      confirmDialog.current?.close()
      if (articleId) {
        setNotice('更新内容を保存しました。')
      } else {
        setFlashNotice('公開内容を保存しました。')
        navigate({ to: '/admin/edit/$articleId', params: { articleId: saved.id }, replace: true })
      }
    } catch (caught) {
      const status =
        typeof caught === 'object' && caught !== null && 'status' in caught ? caught.status : undefined
      setError(
        status === 401
          ? '編集トークンが一致しません。ログイン画面で入力し直してください。'
          : status === 403
            ? 'この環境では編集APIが有効になっていません。'
            : caught instanceof Error
              ? caught.message
              : '保存に失敗しました。',
      )
      confirmDialog.current?.close()
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="admin-empty">記事を読み込んでいます…</p>
  if (error && articleId && !values.id)
    return (
      <>
        <p className="admin-notice admin-error" role="alert">
          {error}
        </p>
        <button className="admin-button is-secondary" type="button" onClick={() => void load()}>
          再試行
        </button>
      </>
    )

  const field = <Key extends keyof ArticleFormValues>(key: Key) => ({
    value: values[key] as string,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      update(key, event.target.value as ArticleFormValues[Key]),
  })

  return (
    <>
      <div className="admin-title-row">
        <h1 className="admin-title">{articleId ? '記事編集' : '新規投稿'}</h1>
      </div>
      {draftAvailable ? (
        <p className="admin-notice">
          このブラウザに下書きがあります。
          <button className="admin-button is-secondary" type="button" onClick={resumeDraft}>
            再開する
          </button>{' '}
          <button
            className="admin-button is-secondary"
            type="button"
            onClick={() => discardDialog.current?.showModal()}
          >
            削除する
          </button>
        </p>
      ) : null}
      {error ? (
        <p className="admin-notice admin-error" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="admin-notice" role="status">
          {notice}
        </p>
      ) : null}
      <form className="admin-form" onSubmit={requestSubmit}>
        <section className="admin-section">
          <h2>トップ画像</h2>
          <ArticleImage
            article={{
              id: values.id || 'new',
              thumbnail: values.thumbnail || '/images/article-placeholder.png',
              category: values.category,
            }}
            className="admin-image-preview"
          />
          <label className="admin-field">
            画像URL
            <input className="admin-input" required {...field('thumbnail')} />
            <small>サイト内パスまたは HTTP(S) URLです。</small>
          </label>
          <label className="admin-field">
            画像クレジット
            <input className="admin-input" required {...field('photoCredit')} />
          </label>
        </section>
        <section className="admin-section">
          <h2>記事情報</h2>
          <label className="admin-field">
            記事ID
            <input
              className="admin-input"
              required
              disabled={Boolean(articleId)}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              {...field('id')}
            />
            <small>小文字の英数とハイフンで入力します。</small>
          </label>
          <label className="admin-field">
            タイトル
            <input className="admin-input" required maxLength={180} {...field('title')} />
          </label>
          <label className="admin-field">
            カテゴリ
            <select className="admin-select" {...field('category')}>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-field">
            公開日時
            <input
              className="admin-input"
              required
              type="datetime-local"
              value={values.publishedAt}
              onChange={(event) => {
                update('publishedAt', event.target.value)
                update('publishedAtOriginal', '')
              }}
            />
          </label>
          <label className="admin-field">
            本文（Markdown）
            <span className="admin-markdown-actions">
              <button
                type="button"
                className="admin-button is-secondary"
                onClick={() => update('body', `${values.body}${values.body ? '\n\n' : ''}## 小見出し\n`)}
              >
                ＋ 小見出し
              </button>
              <button
                type="button"
                className="admin-button is-secondary"
                onClick={() =>
                  update('body', `${values.body}${values.body ? '\n\n' : ''}![写真の説明](https://)\n`)
                }
              >
                ＋ 写真
              </button>
            </span>
            <textarea className="admin-textarea" required {...field('body')} />
          </label>
          <label className="admin-field">
            著者
            <input className="admin-input" {...field('author')} />
          </label>
          <label className="admin-field">
            タグ
            <input className="admin-input" {...field('tags')} />
            <small>複数ある場合はカンマ区切りで入力します。</small>
          </label>
          <label className="admin-check">
            <input
              type="checkbox"
              checked={values.isSatire}
              onChange={(event) => update('isSatire', event.target.checked)}
            />
            フィクション／風刺記事として表示する
          </label>
        </section>
        <section className="admin-section">
          <h2>出典</h2>
          <label className="admin-field">
            区分
            <select className="admin-select" {...field('sourceLabel')}>
              <option value="editorial">編集部</option>
              <option value="experience">体験談</option>
              <option value="official">公式情報</option>
            </select>
          </label>
          <label className="admin-field">
            出典URL
            <input
              className="admin-input"
              type="url"
              required={values.sourceLabel === 'official'}
              {...field('sourceUrl')}
            />
            <small>公式情報には HTTPS URL が必要です。</small>
          </label>
          <label className="admin-check">
            <input
              type="checkbox"
              checked={values.isSafetyNotice}
              onChange={(event) => update('isSafetyNotice', event.target.checked)}
            />
            安全に関する公式情報として表示する
          </label>
        </section>
        <section className="admin-section">
          <div className="admin-title-row">
            <h2>山の情報</h2>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={values.mountainEnabled}
                onChange={(event) => update('mountainEnabled', event.target.checked)}
              />
              山の記事として登録
            </label>
          </div>
          {values.mountainEnabled ? (
            <>
              <div className="admin-grid">
                <label className="admin-field">
                  山の名前
                  <input className="admin-input" required {...field('mountainName')} />
                </label>
                <label className="admin-field">
                  難易度
                  <select className="admin-select" {...field('difficulty')}>
                    <option value="">未設定</option>
                    <option value="beginner">初級</option>
                    <option value="intermediate">中級</option>
                  </select>
                </label>
              </div>
              <div className="admin-grid">
                <label className="admin-field">
                  緯度
                  <input className="admin-input" inputMode="decimal" {...field('latitude')} />
                </label>
                <label className="admin-field">
                  経度
                  <input className="admin-input" inputMode="decimal" {...field('longitude')} />
                </label>
              </div>
              <div className="admin-grid">
                <label className="admin-field">
                  標高（m）
                  <input className="admin-input" inputMode="numeric" {...field('elevationMeters')} />
                </label>
                <label className="admin-field">
                  所要時間（分）
                  <input className="admin-input" inputMode="numeric" {...field('durationMinutes')} />
                </label>
              </div>
              <label className="admin-field">
                ベストシーズン
                <input className="admin-input" {...field('bestSeason')} />
              </label>
            </>
          ) : null}
        </section>
        <div className="admin-actions">
          <button className="admin-button is-secondary" type="button" onClick={saveDraft}>
            下書き保存
          </button>
          <button className="admin-button is-secondary" type="button" onClick={openPreview}>
            プレビュー
          </button>
          <button className="admin-button" type="submit">
            {articleId ? '更新する' : '投稿する'}
          </button>
        </div>
      </form>
      <dialog ref={confirmDialog} className="admin-dialog">
        <div className="admin-dialog-content">
          <h2>{articleId ? 'この内容で更新しますか？' : 'この内容で公開しますか？'}</h2>
          <p>保存すると読者向けのトップと一覧に表示されます。</p>
          <div className="admin-dialog-actions">
            <button
              className="admin-button is-secondary"
              type="button"
              onClick={() => confirmDialog.current?.close()}
            >
              戻る
            </button>
            <button className="admin-button" type="button" disabled={saving} onClick={() => void publish()}>
              {saving ? '保存中…' : articleId ? '更新する' : '公開する'}
            </button>
          </div>
        </div>
      </dialog>
      <dialog ref={discardDialog} className="admin-dialog">
        <div className="admin-dialog-content">
          <h2>この下書きを削除しますか？</h2>
          <p>削除すると元に戻せません。</p>
          <div className="admin-dialog-actions">
            <button
              className="admin-button is-secondary"
              type="button"
              onClick={() => discardDialog.current?.close()}
            >
              キャンセル
            </button>
            <button
              className="admin-button is-danger"
              type="button"
              onClick={() => {
                discardDraft()
                discardDialog.current?.close()
              }}
            >
              削除する
            </button>
          </div>
        </div>
      </dialog>
      <dialog ref={previewDialog} className="admin-dialog" onClose={() => setPreview(null)}>
        <div className="admin-dialog-content">
          <h2>プレビュー</h2>
          {preview ? (
            <>
              <p className="admin-meta">
                {preview.category}　{new Date(preview.publishedAt).toLocaleString('ja-JP')}
              </p>
              <h3>{preview.title}</h3>
              <p style={{ whiteSpace: 'pre-wrap' }}>{preview.body}</p>
            </>
          ) : null}
          <div className="admin-dialog-actions">
            <button className="admin-button" type="button" onClick={() => previewDialog.current?.close()}>
              閉じる
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
