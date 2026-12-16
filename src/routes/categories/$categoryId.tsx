import { useEffect, useRef } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { categories, getCategoryLabel } from '../../lib/categories'
import { ArticleCard, isSampleArticle } from '../../reader/ArticleCard'
import { useArticles } from '../../reader/api'
import '../../reader/reader.css'

export const Route = createFileRoute('/categories/$categoryId')({ component: CategoryPage })

function CategoryPage() {
  const { categoryId } = Route.useParams()
  const activeChip = useRef<HTMLAnchorElement>(null)
  const category = getCategoryLabel(categoryId)
  const { articles, loading, error, reload } = useArticles({ category: categoryId })
  const hasSampleArticles = articles.some(isSampleArticle)
  const categoryDescription = `${category}の記事を、新しい順に表示します。`

  useEffect(() => {
    activeChip.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [categoryId])

  return (
    <div className="reader-page">
      <main className="reader-content">
        <nav className="reader-chip-row" aria-label="カテゴリ">
          <Link to="/" search={(previous) => previous} className="reader-chip">
            すべて
          </Link>
          {categories.map((item) => (
            <Link
              key={item.id}
              to="/categories/$categoryId"
              params={{ categoryId: item.id }}
              search={(previous) => previous}
              className={`reader-chip${item.id === categoryId ? ' is-active' : ''}`}
              ref={item.id === categoryId ? activeChip : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <section aria-labelledby="category-heading">
          <div className="reader-section-heading">
            <h1 id="category-heading" className="reader-heading">
              {category}
            </h1>
            {hasSampleArticles && <span className="reader-section-meta">サンプル記事</span>}
          </div>
          <p className="reader-description">{categoryDescription}</p>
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
          {!loading && !error && articles.length === 0 && (
            <div className="reader-notice">
              <p>このカテゴリには記事がありません。</p>
            </div>
          )}
          {!loading && !error && articles.length > 0 && (
            <div className="article-list" style={{ marginTop: '14px' }}>
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
