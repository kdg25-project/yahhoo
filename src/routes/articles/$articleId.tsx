import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/articles/$articleId')({ component: ArticleDetailPage })

function ArticleDetailPage() {
  return (
    <article className="page page-articles article-detail">
      <h1>記事タイトルが入る場所</h1>
      <p className="page-lead">詳細画面の見本です。本文、写真、公開日、出典、山の天気を順に読める画面です。</p>
      <div className="detail-image" aria-hidden="true" />
      <section className="check-card" aria-labelledby="check-heading">
        <h2 id="check-heading">行く前にチェック</h2>
        <dl><div><dt>難易度</dt><dd>記事データから表示</dd></div><div><dt>所要時間</dt><dd>記事データから表示</dd></div><div><dt>天気</dt><dd>天気 API から表示</dd></div></dl>
      </section>
      <Link to="/articles" className="text-link">← 記事一覧へ</Link>
    </article>
  )
}
