import { createArticleApi } from '../server/article-api.js'
import { BundledArticleRepository } from './bundled-article-repository.js'
import { createWeatherService } from '../server/weather.js'

// wrangler.jsonc routes only /api and /api/* here; other requests use ASSETS.
// Successful forecasts remain cached. Pending promises are request-scoped in
// Workers, so they must not be shared through module state.
export default createArticleApi({
  repository: new BundledArticleRepository(),
  weatherService: createWeatherService({ coalesceInFlight: false }),
})
