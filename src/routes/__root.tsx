import { Link, Outlet, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand" aria-label="やっほー トップへ">
          <span className="brand-mark" aria-hidden="true">〽</span>
          <span>やっほー</span>
        </Link>
        <nav aria-label="メインナビゲーション">
          <Link to="/" activeProps={{ className: 'nav-link is-active' }} className="nav-link">ホーム</Link>
          <Link to="/articles" activeProps={{ className: 'nav-link is-active' }} className="nav-link">記事一覧</Link>
        </nav>
      </header>
      <main><Outlet /></main>
      <footer className="site-footer">週末、どの山いく？</footer>
    </div>
  )
}
