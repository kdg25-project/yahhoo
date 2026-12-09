import { serve } from '@hono/node-server'
import { createApp } from './server/app.js'

const app = createApp()

const port = 8787

serve({ fetch: app.fetch, port })
console.info(`API server listening on http://localhost:${port}`)
