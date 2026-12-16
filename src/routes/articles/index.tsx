import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { categories, getCategoryLabel } from '../../lib/categories'
import { ArticleCard, isSampleArticle } from '../../reader/ArticleCard'
import { useArticles } from '../../reader/api'
import '../../reader/reader.css'

const ArticleMap = lazy(async () => ({ default: (await import('../../reader/ArticleMap')).ArticleMap }))

type ReaderView = 'list' | 'map'

export const Route = createFileRoute('/articles/')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string; category?: string; official?: boolean; view?: ReaderView } => ({
    q: typeof search.q === 'string' && search.q ? search.q.slice(0, 100) : undefined,
    category:
      typeof search.category === 'string' && categories.some((item) => item.id === search.category)
        ? search.category
        : undefined,
    official:
      search.official === '1' || search.official === 'true' || search.official === true ? true : undefined,
    view: search.view === 'map' ? 'map' : undefined,
  }),
  component: ArticlesPage,
})

function ArticlesPage() {
  const { q = '', category = '', official = false, view } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [query, setQuery] = useState(q)
  const officialOnly = official
  const { articles, loading, error, reload } = useArticles({ category, query: q })
  const visibleArticles = officialOnly
    ? articles.filter((article) => article.source.label === 'official')
    : articles
  const hasSampleArticles = visibleArticles.some(isSampleArticle)
  const activeView: ReaderView = view === 'map' ? 'map' : 'list'

  useEffect(() => setQuery(q), [q])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void navigate({
      search: (previous) => ({ ...previous, q: query.trim(), category, official: officialOnly, view }),
    })
  }

  function updateFilters(next: { q?: string; category?: string; official?: boolean; view?: ReaderView }) {
    void navigate({
      search: (previous) => ({
        ...previous,
        q: next.q ?? q,
        category: next.category ?? category,
        official: next.official ?? officialOnly,
        view: next.view ?? activeView,
      }),
    })
  }

  return (
    <div className="reader-page">
      <main className="reader-content">
        <form className="search-form" onSubmit={submit}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.4 15.4 4.5 4.5" />
          </svg>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="記事を検索"
            aria-label="記事を検索"
            maxLength={100}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              aria-label="検索語を消去"
              onClick={() => {
                setQuery('')
                updateFilters({ q: '' })
              }}
            >
              ×
            </button>
          )}
          <button type="submit">検索</button>
        </form>
        <div className="search-filter" aria-label="検索の絞り込み">
          <span className="search-filter__label">絞り込み</span>
          <button
            type="button"
            className={`reader-chip${!category ? ' is-active' : ''}`}
            aria-pressed={!category}
            onClick={() => updateFilters({ category: '' })}
          >
            すべて
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`reader-chip${category === item.id ? ' is-active' : ''}`}
              aria-pressed={category === item.id}
              onClick={() => updateFilters({ category: item.id })}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className={`reader-chip${officialOnly ? ' is-active' : ''}`}
            aria-pressed={officialOnly}
            onClick={() => updateFilters({ official: !officialOnly })}
          >
            公式発表のみ
          </button>
        </div>
        <h2 className="reader-result-heading">
          {q ? `「${q}」の検索結果` : category ? `${getCategoryLabel(category)}の記事` : 'すべての記事'}{' '}
          <span>{loading ? '' : `${visibleArticles.length}件`}</span>
          {hasSampleArticles && <small className="reader-section-meta">サンプル記事</small>}
        </h2>
        <div className="reader-view-switch" aria-label="記事の表示方法">
          <button
            type="button"
            aria-pressed={activeView === 'list'}
            onClick={() => updateFilters({ view: 'list' })}
          >
            一覧
          </button>
          <button
            type="button"
            aria-pressed={activeView === 'map'}
            onClick={() => updateFilters({ view: 'map' })}
          >
            地図
          </button>
        </div>
        {loading && (
          <div className="reader-notice">
            <p>記事を読み込んでいます。</p>
          </div>
        )}
        {error && (
          <div className="reader-notice">
            <p>
              <strong>記事を読み込めませんでした。</strong>
            </p>
            <button type="button" className="reader-retry" onClick={reload}>
              再試行
            </button>
          </div>
        )}
        {!loading && !error && visibleArticles.length === 0 && (
          <div className="reader-notice">
            <p>
              <strong>見つかりませんでした。</strong>
            </p>
            <p>{q ? `「${q}」に合う記事はありません。` : '条件を変えて探してください。'}</p>
          </div>
        )}
        {!loading && !error && visibleArticles.length > 0 && activeView === 'map' && (
          <Suspense fallback={<div className="reader-notice"><p>地図を準備しています。</p></div>}>
            <ArticleMap
              articles={visibleArticles}
              search={{
                q: q || undefined,
                category: category || undefined,
                official: officialOnly || undefined,
                view: 'map',
              }}
            />
          </Suspense>
        )}
        {!loading && !error && visibleArticles.length > 0 && activeView === 'list' && (
          <div className="article-list">
            {visibleArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
