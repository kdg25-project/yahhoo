import { Link, createFileRoute } from '@tanstack/react-router'

import { useBookmarks } from '../lib/bookmarks'
import { ArticleCard } from '../reader/ArticleCard'
import { useArticles } from '../reader/api'
import '../reader/reader.css'

export const Route = createFileRoute('/bookmarks')({ component: BookmarksPage })

function BookmarksPage() {
  const { ids } = useBookmarks()
  const { articles, loading, error, reload } = useArticles()
  const savedArticles = articles.filter((article) => ids.includes(article.id))

  return (
    <div className="reader-page">
      <main className="reader-content">
        <section aria-labelledby="saved-heading">
          <h1 id="saved-heading" className="saved-heading">
            週末に行きたい山 <span>{savedArticles.length}件</span>
          </h1>
          <p className="saved-copy">記事の「保存」を押すと、ここに並びます。この端末に保存されます。</p>
          {loading && (
            <div className="reader-notice">
              <p>保存した記事を読み込んでいます。</p>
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
          {!loading && !error && savedArticles.length === 0 && (
            <div className="reader-notice">
              <p>
                <strong>まだ保存した記事はありません。</strong>
              </p>
              <p>
                <Link to="/articles" search={(previous) => previous}>
                  記事を探す　›
                </Link>
              </p>
            </div>
          )}
          {!loading && !error && savedArticles.length > 0 && (
            <div className="article-list">
              {savedArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
