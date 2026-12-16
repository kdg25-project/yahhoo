import { Link, useNavigate } from '@tanstack/react-router'
import { ReactNode, useEffect } from 'react'

import { clearEditorToken, useEditorToken } from './editor-session'
import './admin.css'

export function AdminShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const token = useEditorToken()

  useEffect(() => {
    if (!token) navigate({ to: '/login', replace: true })
  }, [navigate, token])

  if (!token) return null

  return (
    <section className="admin-page">
      <header className="admin-header">
        <Link to="/" className="admin-brand" aria-label="やっほー！ トップへ">
          やっほー！
        </Link>
        <nav aria-label="管理ナビゲーション">
          <Link to="/admin" activeProps={{ className: 'is-active' }}>
            記事一覧
          </Link>
          <button
            type="button"
            onClick={() => {
              clearEditorToken()
              navigate({ to: '/login' })
            }}
          >
            ログアウト
          </button>
        </nav>
      </header>
      <main className="admin-content">{children}</main>
    </section>
  )
}
