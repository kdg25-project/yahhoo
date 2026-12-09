import { Link, createFileRoute } from '@tanstack/react-router'
import { getCategoryLabel } from '../../lib/categories'

export const Route = createFileRoute('/categories/$categoryId')({ component: CategoryPage })

function CategoryPage() {
  const { categoryId } = Route.useParams()
  const category = getCategoryLabel(categoryId)

  return (
    <div className="page page-articles">
      <h1>{category}</h1>
      <p className="page-lead">カテゴリ別の記事一覧を表示する画面の土台です。</p>
      <section className="coming-soon" aria-labelledby="category-frame-heading">
        <h2 id="category-frame-heading">{category}の記事をここに表示します</h2>
        <p>記事データと絞り込み条件は今後接続します。</p>
      </section>
      <Link to="/articles" className="text-link">← 記事一覧へ</Link>
    </div>
  )
}
