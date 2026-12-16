import { Link } from '@tanstack/react-router'

import type { ArticleSummary } from '../server/article-schema'
import { getCategoryLabel } from '../lib/categories'
import { useBookmarks } from '../lib/bookmarks'
import { ArticleImage } from '../illustrations/ArticleImage'
import { formatPublishedDate } from './api'
import { useReaction } from './reactions'
import './reader.css'

export function articleDisplayTitle(title: string) {
  return title.replace(/^【サンプル】\s*/, '')
}

export function isSampleArticle(article: Pick<ArticleSummary, 'title'>) {
  return article.title.startsWith('【サンプル】')
}

export function ArticleCard({ article }: { article: ArticleSummary }) {
  const { ids, toggle } = useBookmarks()
  const { active: reacted, toggle: toggleReaction } = useReaction(article.id)
  const saved = ids.includes(article.id)
  const sourceLabel =
    article.source.label === 'official' ? '公式情報' : article.source.label === 'experience' ? '体験談' : '編集部'

  return (
    <article className="article-card">
      <Link
        to="/articles/$articleId"
        params={{ articleId: article.id }}
        search={(previous) => previous}
        className="article-card__main"
        aria-label={`${articleDisplayTitle(article.title)}を読む`}
      >
        <ArticleImage article={article} className="article-card__image" />
        <span className="article-card__body">
          <strong>{articleDisplayTitle(article.title)}</strong>
          <small>
            <span>
              {getCategoryLabel(article.category)}　{formatPublishedDate(article.publishedAt)}
            </span>
            <em className={`article-source-label article-source-label--${article.source.label}`}>{sourceLabel}</em>
          </small>
        </span>
      </Link>
      <button
        type="button"
        className={`article-card__save${saved ? ' is-saved' : ''}`}
        onClick={() => toggle(article.id)}
        aria-pressed={saved}
        aria-label={saved ? `${article.title}の保存を解除` : `${article.title}を保存`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.5 3.5h11v17l-5.5-3.7-5.5 3.7v-17Z" />
        </svg>
        <span className="sr-only">{saved ? '保存済み' : '保存'}</span>
      </button>
      <button
        type="button"
        className={`article-card__reaction${reacted ? ' is-active' : ''}`}
        onClick={toggleReaction}
        aria-pressed={reacted}
        aria-label={`${article.title}にやっほーを送る`}
      >
        <span>やっほー</span>
        <b>{reacted ? 1 : 0}</b>
      </button>
    </article>
  )
}
