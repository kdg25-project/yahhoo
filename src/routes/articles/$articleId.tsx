import { createFileRoute } from '@tanstack/react-router'

import { ArticleDetail } from '../../detail/ArticleDetail'
import '../../detail/article-detail.css'

export const Route = createFileRoute('/articles/$articleId')({ component: ArticleDetailPage })

function ArticleDetailPage() {
  const { articleId } = Route.useParams()
  return <ArticleDetail articleId={articleId} />
}
