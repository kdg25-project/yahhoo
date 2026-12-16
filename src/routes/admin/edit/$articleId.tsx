import { createFileRoute } from '@tanstack/react-router'

import { ArticleEditor } from '../../../admin/ArticleEditor'
import { AdminShell } from '../../../admin/AdminShell'

export const Route = createFileRoute('/admin/edit/$articleId')({ component: EditArticlePage })

function EditArticlePage() {
  const { articleId } = Route.useParams()
  return (
    <AdminShell>
      <ArticleEditor articleId={articleId} />
    </AdminShell>
  )
}
