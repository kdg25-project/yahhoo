import { createArticleApi } from '../server/article-api.js'
import { BundledArticleRepository } from './bundled-article-repository.js'

// wrangler.jsonc routes only /api and /api/* here; other requests use ASSETS.
export default createArticleApi({ repository: new BundledArticleRepository() })
