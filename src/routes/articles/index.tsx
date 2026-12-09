import { Link, createFileRoute } from '@tanstack/react-router'

const articleFrames = [
  { id: 'sample-article-1', category: '季節のやま', title: '記事一覧の表示エリア', tone: 'sun' },
  { id: 'sample-article-2', category: '山のいま', title: 'カテゴリ・新着順の表示エリア', tone: 'forest' },
  { id: 'sample-article-3', category: 'はじめての山', title: '記事カードの表示エリア', tone: 'sky' },
]

export const Route = createFileRoute('/articles/')({ component: ArticlesPage })

function ArticlesPage() {
  return (
    <div className="page page-articles">
      <h1>記事一覧</h1>
      <p className="page-lead">チームの記事データを接続すると、ここに新着記事が並びます。</p>
      <div className="article-frame-grid" aria-label="記事一覧の画面見本">
        {articleFrames.map((article) => (
          <Link key={article.id} to="/articles/$articleId" params={{ articleId: article.id }} className="article-frame">
            <div className={`article-image article-image-${article.tone}`} aria-hidden="true" />
            <p>{article.category}</p><h2>{article.title}</h2><span>詳細画面へ →</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
