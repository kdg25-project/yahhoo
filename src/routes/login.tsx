import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { FormEvent, useState } from 'react'

import { setEditorToken, useEditorToken } from '../admin/editor-session'
import '../admin/admin.css'

export const Route = createFileRoute('/login')({ component: LoginPage })

function LoginPage() {
  const navigate = useNavigate()
  const currentToken = useEditorToken()
  const [token, setToken] = useState('')
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token.trim()) {
      setError('編集トークンを入力してください。')
      return
    }
    setEditorToken(token)
    navigate({ to: '/admin' })
  }

  return (
    <section className="admin-page admin-login">
      <h1>編集者ログイン</h1>
      <p>
        記事の投稿と更新は、サーバーに設定された編集トークンで認可されます。入力したトークンはこの画面を開いている間だけ保持します。
      </p>
      {currentToken ? (
        <p className="admin-notice">編集トークンを入力済みです。ログインし直すと差し替えられます。</p>
      ) : null}
      <form className="admin-login-form" onSubmit={submit}>
        <label className="admin-field">
          編集トークン
          <input
            className="admin-input"
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            autoComplete="off"
          />
          <small>この端末やブラウザの保存領域には記録しません。</small>
        </label>
        {error ? (
          <p className="admin-notice admin-error" role="alert">
            {error}
          </p>
        ) : null}
        <button className="admin-button" type="submit">
          管理画面へ進む
        </button>
      </form>
    </section>
  )
}
