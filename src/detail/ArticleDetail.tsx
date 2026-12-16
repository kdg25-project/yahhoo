import { Link, useRouterState } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { ArticleImage } from '../illustrations/ArticleImage'
import { useBookmarks } from '../lib/bookmarks'
import { getCategoryLabel } from '../lib/categories'
import type { Article, ArticleSummary } from '../server/article-schema'
import type { WeatherForecast } from '../server/weather'
import { extractSummitNote, markdownBlocks, markdownInlineParts, type MarkdownBlock } from './markdown'
import { SummitEcho } from './SummitEcho'

type ApiError = { error?: { message?: string } }
type DetailResponse = { article: Article }
type WeatherResponse = { weather: WeatherForecast }
type ArticleListResponse = { articles: ArticleSummary[] }
type RemoteState<T> =
  | { status: 'loading' }
  | { status: 'ready'; value: T }
  | { status: 'error'; message: string }

const sourceLabels = { official: '公式情報', experience: '体験談', editorial: '編集部' } as const

export function ArticleDetail({ articleId }: { articleId: string }) {
  return <ArticleDetailForId key={articleId} articleId={articleId} />
}

function ArticleDetailForId({ articleId }: { articleId: string }) {
  const [articleState, setArticleState] = useState<RemoteState<Article>>({ status: 'loading' })
  const [weatherState, setWeatherState] = useState<RemoteState<WeatherForecast> | null>(null)
  const [articleAttempt, setArticleAttempt] = useState(0)
  const [weatherAttempt, setWeatherAttempt] = useState(0)
  const { ids, toggle } = useBookmarks()

  useEffect(() => {
    const controller = new AbortController()
    setArticleState({ status: 'loading' })
    setWeatherState(null)
    void fetchJson<DetailResponse>(`/api/articles/${encodeURIComponent(articleId)}`, controller.signal)
      .then(({ article }) => setArticleState({ status: 'ready', value: article }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setArticleState({ status: 'error', message: messageFrom(error, '記事を読み込めませんでした。') })
      })
    return () => controller.abort()
  }, [articleId, articleAttempt])

  const article = articleState.status === 'ready' ? articleState.value : null
  const hasWeatherCoordinates =
    article?.mountain?.latitude !== undefined && article.mountain.longitude !== undefined
  useEffect(() => {
    if (!article || !hasWeatherCoordinates) return
    const controller = new AbortController()
    setWeatherState({ status: 'loading' })
    void fetchJson<WeatherResponse>(
      `/api/articles/${encodeURIComponent(article.id)}/weather`,
      controller.signal,
    )
      .then(({ weather }) => setWeatherState({ status: 'ready', value: weather }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setWeatherState({
            status: 'error',
            message: messageFrom(error, '天気情報を読み込めませんでした。'),
          })
      })
    return () => controller.abort()
  }, [article, hasWeatherCoordinates, weatherAttempt])

  if (articleState.status === 'loading') return <LoadingDetail />
  if (articleState.status === 'error')
    return (
      <ErrorDetail message={articleState.message} onRetry={() => setArticleAttempt((value) => value + 1)} />
    )

  return (
    <LoadedDetail
      article={articleState.value}
      weatherState={weatherState}
      onWeatherRetry={() => setWeatherAttempt((value) => value + 1)}
      saved={ids.includes(articleState.value.id)}
      onSave={() => toggle(articleState.value.id)}
    />
  )
}

function LoadedDetail({
  article,
  weatherState,
  onWeatherRetry,
  saved,
  onSave,
}: {
  article: Article
  weatherState: RemoteState<WeatherForecast> | null
  onWeatherRetry: () => void
  saved: boolean
  onSave: () => void
}) {
  const [usesIllustration, setUsesIllustration] = useState(article.thumbnail === '/images/article-placeholder.png')
  const hasWeatherCoordinates =
    article.mountain?.latitude !== undefined && article.mountain.longitude !== undefined
  const { note: summitNote, content: articleBlocks } = extractSummitNote(markdownBlocks(article.body))
  const credit = usesIllustration ? 'イラスト：やっほー！編集部' : `写真：${article.photoCredit}`

  return (
    <article className="article-detail">
      <div className="detail-hero">
        <ArticleImage article={article} className="detail-hero-image" onIllustrationChange={setUsesIllustration} />
        <BackToList className="detail-hero-back" listLabel="‹ 一覧へ" mapLabel="‹ 地図へ" />
      </div>
      <div className="detail-content">
        <button type="button" className="detail-save" aria-pressed={saved} onClick={onSave}>
          <BookmarkIcon />
          {saved ? '保存済み' : '保存'}
        </button>
        <small className="detail-credit" aria-label="画像クレジット">{credit}</small>
        <Link
          to="/categories/$categoryId"
          params={{ categoryId: article.category }}
          search={(previous) => ({ season: previous.season })}
          className="detail-category"
        >
          {getCategoryLabel(article.category)}
        </Link>
        <h1>{article.title}</h1>
        <p className={`detail-source detail-source--${article.source.label}`}>
          <span className="detail-source__label">{sourceLabels[article.source.label]}</span>
          {article.source.url ? (
            <a href={article.source.url} target="_blank" rel="noreferrer">
              情報元を開く
            </a>
          ) : article.author ? (
            <span>{article.author}</span>
          ) : null}
        </p>
        <p className="detail-meta">
          {formatDate(article.publishedAt)} 公開
          {article.durationMinutes ? `　・　歩行 ${formatDuration(article.durationMinutes)}` : ''}
        </p>
        {article.isSafetyNotice ? (
          <p className="detail-safety">安全に関する情報です。出発前に情報元の最新案内を確認してください。</p>
        ) : null}
        {article.isSatire ? (
          <p className="detail-satire">このページは創作・風刺として公開されています。</p>
        ) : null}
        {article.mountain || article.difficulty || article.bestSeason ? <Facts article={article} /> : null}
        <MarkdownBody blocks={articleBlocks} />
        {hasWeatherCoordinates ? (
          <WeatherPanel state={weatherState} articleId={article.id} onRetry={onWeatherRetry} />
        ) : null}
        {article.tags?.length ? (
          <ul className="detail-tags" aria-label="タグ">
            {article.tags.map((tag) => (
              <li key={tag}>#{tag}</li>
            ))}
          </ul>
        ) : null}
        <RelatedArticles article={article} />
        <SummitEcho article={article} note={summitNote} />
      </div>
    </article>
  )
}

function Facts({ article }: { article: Article }) {
  return (
    <section className="detail-facts" aria-label="登山の目安">
      {article.mountain ? (
        <p>
          <span>山</span>
          {article.mountain.name}
          {article.mountain.elevationMeters ? ` ${article.mountain.elevationMeters.toLocaleString()}m` : ''}
        </p>
      ) : null}
      {article.difficulty ? (
        <p>
          <span>難易度</span>
          {article.difficulty === 'beginner' ? 'はじめて向け' : '経験者向け'}
        </p>
      ) : null}
      {article.bestSeason ? (
        <p>
          <span>おすすめ</span>
          {article.bestSeason}
        </p>
      ) : null}
    </section>
  )
}

function WeatherPanel({
  state,
  articleId,
  onRetry,
}: {
  state: RemoteState<WeatherForecast> | null
  articleId: string
  onRetry: () => void
}) {
  if (!state || state.status === 'loading')
    return (
      <section className="detail-weather">
        <h2>山の天気</h2>
        <p>天気を読み込んでいます…</p>
      </section>
    )
  if (state.status === 'error')
    return (
      <section className="detail-weather">
        <h2>山の天気</h2>
        <p>{state.message}</p>
        <button type="button" onClick={onRetry}>
          天気を再試行
        </button>
      </section>
    )
  const { value: weather } = state
  const today = weather.days[0]
  return (
    <section className="detail-weather" aria-labelledby={`weather-${articleId}`}>
      <h2 id={`weather-${articleId}`}>山の天気</h2>
      <p className="detail-weather-current">
        <span aria-hidden="true">{weatherSymbol(weather.current.weatherCode)}</span>
        {Math.round(weather.current.temperatureC)}℃{' '}
        <small>体感 {Math.round(weather.current.apparentTemperatureC)}℃</small>
      </p>
      {today ? (
        <p>
          {formatShortDate(today.date)}　{weatherSymbol(today.weatherCode)}　
          {Math.round(today.temperatureMinC)}〜{Math.round(today.temperatureMaxC)}℃
          {today.precipitationProbabilityMax !== undefined
            ? `　降水 ${today.precipitationProbabilityMax}%`
            : ''}
        </p>
      ) : null}
      <p className="detail-weather-time">取得 {formatFetchedAt(weather.fetchedAt, weather.timeZone)}</p>
      <span className="detail-weather-links">
        <a href={weather.attribution.providerUrl} target="_blank" rel="noreferrer">
          {weather.attribution.providerName}
        </a>
        <a href={weather.attribution.licenseUrl} target="_blank" rel="noreferrer">
          ライセンス
        </a>
      </span>
    </section>
  )
}

function RelatedArticles({ article }: { article: Article }) {
  const [state, setState] = useState<RemoteState<ArticleSummary[]>>({ status: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })
    void fetchJson<ArticleListResponse>(
      `/api/articles?category=${encodeURIComponent(article.category)}`,
      controller.signal,
    )
      .then(({ articles }) =>
        setState({
          status: 'ready',
          value: articles.filter((candidate) => candidate.id !== article.id).slice(0, 2),
        }),
      )
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setState({ status: 'error', message: messageFrom(error, '関連記事を読み込めませんでした。') })
      })
    return () => controller.abort()
  }, [article.category, article.id])
  if (state.status === 'loading')
    return (
      <section className="detail-related" aria-label="関連記事">
        <h2>関連記事</h2>
        <p>関連記事を読み込んでいます…</p>
      </section>
    )
  if (state.status === 'error' || !state.value.length) return null
  return (
    <section className="detail-related" aria-label="関連記事">
      <h2>関連記事</h2>
      {state.value.map((candidate) => (
        <Link
          key={candidate.id}
          to="/articles/$articleId"
          params={{ articleId: candidate.id }}
          search={(previous) => ({ season: previous.season })}
        >
          {candidate.title}
          <span aria-hidden="true">›</span>
        </Link>
      ))}
    </section>
  )
}

function MarkdownBody({ blocks }: { blocks: readonly MarkdownBlock[] }) {
  return (
    <section className="detail-body">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading2':
            return <h2 key={index}>{block.value}</h2>
          case 'heading3':
            return <h3 key={index}>{block.value}</h3>
          case 'image':
            return (
              <figure key={index} className="detail-body-image">
                <img src={block.src} alt={block.alt} loading="lazy" />
                <figcaption>{block.alt}</figcaption>
              </figure>
            )
          case 'quote':
            return (
              <aside key={index} className="detail-quote">
                <p>{block.value.replace(/^山頂からひとこと\s*/, '')}</p>
              </aside>
            )
          case 'paragraph':
            return <p key={index}>{inlineMarkdown(block.value)}</p>
        }
      })}
    </section>
  )
}

function inlineMarkdown(text: string) {
  return markdownInlineParts(text).map((part, index) =>
    part.type === 'link' ? (
      <a key={index} href={part.href} target="_blank" rel="noreferrer">
        {part.label}
      </a>
    ) : (
      part.value
    ),
  )
}

function LoadingDetail() {
  return (
    <article className="article-detail detail-loading" aria-busy="true">
      <div className="detail-hero" />
      <div className="detail-content">
        <span />
        <span />
        <span />
        <span />
      </div>
    </article>
  )
}
function ErrorDetail({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <section className="detail-state" aria-live="polite">
      <p>{message}</p>
      <button type="button" className="detail-retry" onClick={onRetry}>
        もう一度試す
      </button>
      <BackToList className="detail-back" listLabel="記事一覧へ" mapLabel="地図へ" />
    </section>
  )
}
function BackToList({
  className,
  listLabel,
  mapLabel,
}: {
  className: string
  listLabel: string
  mapLabel: string
}) {
  const search = useRouterState({ select: (state) => state.location.search })
  const mapView = (search as { view?: unknown }).view === 'map'

  return (
    <Link
      to="/articles"
      search={(previous) => ({
        season: previous.season,
        q: typeof previous.q === 'string' ? previous.q : undefined,
        category: typeof previous.category === 'string' ? previous.category : undefined,
        official: previous.official ? true : undefined,
        view: previous.view === 'map' ? 'map' : undefined,
      })}
      className={className}
    >
      {mapView ? mapLabel : listLabel}
    </Link>
  )
}
function BookmarkIcon() {
  return (
    <svg className="detail-save-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 3.5h11v17l-5.5-3.7-5.5 3.7v-17Z" />
    </svg>
  )
}

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (response.ok) return response.json() as Promise<T>
  const body = (await response.json().catch((): ApiError => ({}))) as ApiError
  throw new Error(body.error?.message ?? '通信に失敗しました。')
}
function messageFrom(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}
function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '公開日未設定'
    : new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric' }).format(
        date,
      )
}
function formatShortDate(value: string) {
  const [year, month, day] = value.split('-')
  return month && day ? `${Number(month)}/${Number(day)}` : year
}
function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return hours ? `${hours}時間${rest ? `${rest}分` : ''}` : `${rest}分`
}
function formatFetchedAt(value: string, timeZone: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '時刻不明'
    : new Intl.DateTimeFormat('ja-JP', {
        timeZone,
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date)
}
function weatherSymbol(code: number) {
  if (code === 0 || code === 1) return '☀'
  if (code === 2 || code === 3 || code === 45 || code === 48) return '☁'
  if (code >= 95) return '⚡'
  if (code >= 71 && code <= 77) return '❄'
  return '☂'
}
