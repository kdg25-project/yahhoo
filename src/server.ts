import { serve } from '@hono/node-server'
import { Hono } from 'hono'

const app = new Hono().basePath('/api')

app.get('/health', (context) => context.json({ status: 'ok' }))
app.notFound((context) => context.json({ error: 'Not Found' }, 404))

const port = 8787

serve({ fetch: app.fetch, port })
console.info(`API server listening on http://localhost:${port}`)
