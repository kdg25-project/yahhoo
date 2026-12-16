import { Link, createFileRoute } from '@tanstack/react-router'
import { categories } from '../lib/categories'
import { ArticleCard, articleDisplayTitle, isSampleArticle } from '../reader/ArticleCard'
import { formatPublishedDate, useArticles } from '../reader/api'
import { ArticleImage } from '../illustrations/ArticleImage'
import '../reader/reader.css'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  const { articles, loading, error, reload } = useArticles()
  const featured = articles.find((article) => article.id === 'condition-forecast-check') ?? articles[0]
  const newest = articles.filter((article) => article.id !== featured?.id).slice(0, 4)
  const hasSampleArticles = articles.some(isSampleArticle)

  return (
    <div className="reader-page">
      <main className="reader-content">
        <nav className="reader-chip-row" aria-label="カテゴリ">
          <Link to="/" search={(previous) => previous} className="reader-chip is-active">
            すべて
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              to="/categories/$categoryId"
              params={{ categoryId: category.id }}
              search={(previous) => previous}
              className="reader-chip"
            >
              {category.label}
            </Link>
          ))}
        </nav>
        <section aria-labelledby="recommended-heading">
          <div className="reader-section-heading">
            <h1 id="recommended-heading" className="reader-section-title">
              おすすめ
            </h1>
            {hasSampleArticles && <span className="reader-section-meta">サンプル記事</span>}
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
          {!loading && !error && featured && (
            <>
              <Link
                to="/articles/$articleId"
                params={{ articleId: featured.id }}
                search={(previous) => previous}
                className="reader-featured"
              >
                <ArticleImage article={featured} className="reader-featured__image" />
                <strong className="reader-featured__title">{articleDisplayTitle(featured.title)}</strong>
              </Link>
              <p className="reader-featured__meta">
                {featured.mountain?.name ??
                  categories.find((category) => category.id === featured.category)?.label}
                <time dateTime={featured.publishedAt}>{formatPublishedDate(featured.publishedAt)}</time>
                <em className={`article-source-label article-source-label--${featured.source.label}`}>
                  {featured.source.label === 'official'
                    ? '公式情報'
                    : featured.source.label === 'experience'
                      ? '体験談'
                      : '編集部'}
                </em>
              </p>
            </>
          )}
          {!loading && !error && !featured && (
            <div className="reader-notice">
              <p>表示できる記事がありません。</p>
            </div>
          )}
        </section>

        {!loading && !error && newest.length > 0 && (
          <section aria-labelledby="latest-heading">
            <h2 id="latest-heading" className="reader-section-title">
              新着
            </h2>
            <div className="article-list">
              {newest.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
            <Link to="/articles" search={(previous) => previous} className="reader-all-link">
              すべての記事を見る　›
            </Link>
          </section>
        )}
      </main>
    </div>
  )
}
