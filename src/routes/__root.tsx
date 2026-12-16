import { Link, Outlet, createRootRoute, redirect, useRouterState } from '@tanstack/react-router'

import { getSeason, type Season } from '../shell/season'

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    const pathname = location.pathname.toLowerCase()
    const isEditorRoute = pathname === '/login'
      || pathname === '/login/'
      || pathname === '/admin'
      || pathname.startsWith('/admin/')

    if (import.meta.env.PROD && isEditorRoute) {
      throw redirect({ to: '/', replace: true })
    }
  },
  component: RootLayout,
  notFoundComponent: NotFound,
  validateSearch: (search: Record<string, unknown>): { season?: string } => (
    typeof search.season === 'string' ? { season: search.season } : {}
  ),
})

function RootLayout() {
  const location = useRouterState({ select: (state) => state.location })
  const season = getSeason(location.search.season)
  const isAdmin = location.pathname.startsWith('/admin')
  const isLogin = location.pathname === '/login'
  const showsReaderTabs = !isAdmin && !isLogin

  return (
    <div
      className={`app-shell season-${season}${showsReaderTabs ? ' has-reader-tabs' : ''}`}
      data-season={season}
    >
      <SeasonMountains season={season} />
      {!isAdmin && <SiteHeader pathname={location.pathname} season={season} />}
      <div className="reader-main"><Outlet /></div>
      {showsReaderTabs && <TabBar season={season} />}
    </div>
  )
}

function SiteHeader({ pathname, season }: { pathname: string, season: Season }) {
  const backTitle = pathname === '/bookmarks'
    ? '保存した記事'
    : pathname === '/articles' || pathname === '/articles/'
      ? '検索'
      : undefined

  if (backTitle) {
    return (
      <header className="site-header site-header--back">
        <Link to="/" search={{ season }} className="back-link">
          <b aria-hidden="true">‹</b>{backTitle}
        </Link>
      </header>
    )
  }

  return (
    <header className="site-header">
      <Link to="/" search={{ season }} className="brand" aria-label="やっほー！ ホームへ">
        やっほー！
      </Link>
      {import.meta.env.PROD ? (
        <span className="header-menu" aria-hidden="true">
          <img src="/illustrations/header-contour.svg" width="84" height="30" alt="" />
        </span>
      ) : (
        <Link to="/login" search={{ season }} className="header-menu" aria-label="編集者ログイン">
          <img src="/illustrations/header-contour.svg" width="84" height="30" alt="" />
        </Link>
      )}
    </header>
  )
}

function TabBar({ season }: { season: Season }) {
  const links = [
    { to: '/', label: 'ホーム', icon: <HomeIcon /> },
    { to: '/articles', label: '検索', icon: <SearchIcon /> },
    { to: '/bookmarks', label: '保存', icon: <BookmarkIcon /> },
  ] as const
  return (
    <nav className="tab-bar" aria-label="メインナビゲーション">
      {links.map(({ to, label, icon }) => (
        <Link
          key={to}
          to={to}
          search={{ season }}
          className="tab-link"
          activeOptions={{ exact: to === '/', includeSearch: false }}
          activeProps={{ className: 'tab-link is-active' }}
        >
          {icon}<span>{label}</span>
        </Link>
      ))}
    </nav>
  )
}

function SeasonMountains({ season }: { season: Season }) {
  return (
    <div className={`season-mountains season-mountains-${season}`} aria-hidden="true">
      <svg viewBox="0 0 390 170" preserveAspectRatio="none" focusable="false">
        <path
          className="mountain-back"
          d={'M0 74.375 65 21.25l54.16667175292969 31.875L195 0l65 44.625 '
            + '65-31.875L390 37.1875V170H0Z'}
        />
        <path
          className="mountain-mid"
          d={'M0 122.1875 54.16666793823242 90.3125l65 24.4375 65-40.375 '
            + '65 34 65-23.375L390 104.125V170H0Z'}
        />
        <path
          className="mountain-front"
          d={'m0 148.75 86.66667175292969-26.5625L162.5 143.4375 '
            + '238.33334350585938 116.875l75.83334350585938 21.25L390 125.375V170H0Z'}
        />
      </svg>
    </div>
  )
}

function NotFound() {
  return (
    <section className="not-found">
      <p>ページが見つかりませんでした。</p>
      <Link to="/" className="button button-primary">ホームへ戻る</Link>
    </section>
  )
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m3.5 10.1 8.5-6.4 8.5 6.4M5.5 9.6v10h13v-10M9.5 19.6v-5h5v5" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.5 4.5" />
    </svg>
  )
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 3.5h11v17l-5.5-3.7-5.5 3.7v-17Z" />
    </svg>
  )
}
