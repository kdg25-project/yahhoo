import { Link, createFileRoute } from '@tanstack/react-router'
import { categories } from '../lib/categories'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  return (
    <div className="page page-home">
      <section className="hero">
        <h1>次の週末を、<br />山で迎えよう。</h1>
        <p className="hero-copy">天気、見どころ、山ごはん。山好きのためのニュースを、<br className="desktop-only" />ひとつの場所から。</p>
        <Link to="/articles" className="primary-link">記事をのぞく <span aria-hidden="true">→</span></Link>
        <div className="mountain-range" aria-hidden="true"><span /><span /><span /></div>
      </section>

      <section className="page-section" aria-labelledby="category-heading">
        <div className="section-heading">
          <h2 id="category-heading">気になる話題から探す</h2>
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <Link key={category.id} to="/categories/$categoryId" params={{ categoryId: category.id }} className={`category-card category-card-${index + 1}`}>
              <strong>{category.label}</strong><i aria-hidden="true">↗</i>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
