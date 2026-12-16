import { createFileRoute } from '@tanstack/react-router'

import { ArticleEditor } from '../../admin/ArticleEditor'
import { AdminShell } from '../../admin/AdminShell'

export const Route = createFileRoute('/admin/new')({ component: NewArticlePage })

function NewArticlePage() {
  return (
    <AdminShell>
      <ArticleEditor />
    </AdminShell>
  )
}
