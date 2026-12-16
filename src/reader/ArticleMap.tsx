import { Link } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'

import { articleDisplayTitle } from './ArticleCard'
import type { ArticleSummary } from '../server/article-schema'
import { clusterNearbyPinGroups, groupLocatedArticles, type MapPinCluster, type MapPinGroup } from './ArticleMapData'
import './article-map.css'
import 'leaflet/dist/leaflet.css'

type MapSearch = {
  q?: string
  category?: string
  official?: boolean
  view: 'map'
}

export function ArticleMap({ articles, search }: { articles: ArticleSummary[]; search: MapSearch }) {
  const pinGroups = useMemo(() => groupLocatedArticles(articles), [articles])
  const [selectedId, setSelectedId] = useState<string | null>(pinGroups[0]?.id ?? null)
  const selectedGroup = pinGroups.find((group) => group.id === selectedId) ?? pinGroups[0]
  const usesMountainSelect = pinGroups.length > 12

  useEffect(() => {
    if (!pinGroups.some((group) => group.id === selectedId)) setSelectedId(pinGroups[0]?.id ?? null)
  }, [pinGroups, selectedId])

  if (pinGroups.length === 0) {
    return (
      <section className="article-map-empty" aria-live="polite">
        <strong>この条件では地図に表示できる記事がありません。</strong>
        <p>山の位置が登録された記事はありません。条件を変えるか、一覧表示で記事を確認してください。</p>
      </section>
    )
  }

  return (
    <section className="article-map" aria-label="山から記事を探す地図">
      <MapCanvas pinGroups={pinGroups} selectedId={selectedGroup?.id} onSelect={setSelectedId} />
      <div className="article-map__footer">
        <p className="article-map__count">地図に表示できる記事 {pinGroups.reduce((count, group) => count + group.articles.length, 0)}件</p>
        <p className="article-map__attribution">
          地図：
          <a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noreferrer">
            国土地理院
          </a>
        </p>
        {usesMountainSelect ? (
          <label className="article-map__picker">
            <span>山名から選ぶ</span>
            <select value={selectedGroup?.id ?? ''} onChange={(event) => setSelectedId(event.target.value)}>
              {pinGroups.map((group) => (
                <option key={group.id} value={group.id}>{group.mountainName}　{group.articles.length}件</option>
              ))}
            </select>
          </label>
        ) : (
          <div className="article-map__places" aria-label="山を選ぶ">
            {pinGroups.map((group) => (
              <button key={group.id} type="button" aria-pressed={selectedGroup?.id === group.id} onClick={() => setSelectedId(group.id)}>
                {group.mountainName}
              </button>
            ))}
          </div>
        )}
        {selectedGroup ? (
          <section className="article-map__selection" aria-live="polite" aria-label="選択中の山の記事">
            <p className="article-map__eyebrow">{selectedGroup.mountainName}</p>
            <h3>{selectedGroup.articles.length === 1 ? 'この山の記事' : `${selectedGroup.articles.length}件の記事`}</h3>
            <ArticleLinks articles={selectedGroup.articles} search={search} />
          </section>
        ) : null}
      </div>
    </section>
  )
}

function ArticleLinks({ articles, search }: { articles: ArticleSummary[]; search: MapSearch }) {
  if (articles.length === 0) return <p className="article-map__empty-links">該当する記事はありません。</p>

  return (
    <ul className="article-map__links">
      {articles.map((article) => (
        <li key={article.id}>
          <Link
            to="/articles/$articleId"
            params={{ articleId: article.id }}
            search={(previous) => ({ ...previous, ...search })}
          >
            {articleDisplayTitle(article.title)}
            <span aria-hidden="true">›</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function MapCanvas({
  pinGroups,
  selectedId,
  onSelect,
}: {
  pinGroups: MapPinGroup[]
  selectedId?: string
  onSelect: (id: string) => void
}) {
  const element = useRef<HTMLDivElement>(null)
  const selectRef = useRef(onSelect)
  const selectedIdRef = useRef(selectedId)
  const markerRef = useRef(new Map<string, { element: HTMLElement; marker: import('leaflet').Marker }>())
  const mapRef = useRef<import('leaflet').Map | null>(null)
  const pinGroupsRef = useRef(pinGroups)
  const [tilesUnavailable, setTilesUnavailable] = useState(false)

  selectRef.current = onSelect
  selectedIdRef.current = selectedId
  pinGroupsRef.current = pinGroups

  useEffect(() => {
    let disposed = false
    let map: import('leaflet').Map | undefined
    setTilesUnavailable(false)

    void import('leaflet').then((leaflet) => {
      if (disposed || !element.current) return

      map = leaflet.map(element.current, { minZoom: 3, scrollWheelZoom: false, zoomControl: true })
      mapRef.current = map

      const bounds: [number, number][] = pinGroups.map((group) => [group.latitude, group.longitude])
      if (bounds.length > 1) map.fitBounds(bounds, { padding: [44, 44], maxZoom: 13 })
      else map.setView(bounds[0], 11)

      const markerLayer = leaflet.layerGroup().addTo(map)
      const renderMarkers = () => {
        markerLayer.clearLayers()
        markerRef.current.clear()
        const clusters = clusterNearbyPinGroups(pinGroupsRef.current, map!.getZoom())
        for (const cluster of clusters) {
          if (cluster.groups.length === 1) addMountainMarker(leaflet, markerLayer, cluster.groups[0], selectedIdRef.current, selectRef, markerRef)
          else addClusterMarker(leaflet, markerLayer, cluster, map!)
        }
      }
      renderMarkers()
      map.on('zoomend', renderMarkers)

      const tiles = leaflet.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png', {
        minZoom: 2,
        maxZoom: 18,
        crossOrigin: true,
      })
      tiles.on('tileerror', () => setTilesUnavailable(true))
      tiles.on('tileload', () => setTilesUnavailable(false))
      tiles.addTo(map)
    })

    return () => {
      disposed = true
      markerRef.current.clear()
      if (mapRef.current === map) mapRef.current = null
      map?.remove()
    }
  }, [pinGroups])

  useEffect(() => {
    for (const [id, { element: markerElement, marker }] of markerRef.current) {
      const selected = id === selectedId
      markerElement.classList.toggle('article-map-pin-wrap--selected', selected)
      markerElement.setAttribute('aria-pressed', String(selected))
      marker.setZIndexOffset(selected ? 1_000 : 0)
    }
  }, [selectedId])

  useEffect(() => {
    const selected = pinGroups.find((group) => group.id === selectedId)
    const map = mapRef.current
    if (!selected || !map) return
    map.setView([selected.latitude, selected.longitude], Math.max(map.getZoom(), 14))
  }, [pinGroups, selectedId])

  return (
    <div className="article-map__canvas-wrap">
      <div ref={element} className="article-map__canvas" aria-label="位置が登録された山の記事地図" />
      {tilesUnavailable ? (
        <p className="article-map__tile-error" role="status">
          地図の一部を読み込めませんでした。下の記事一覧からも選べます。
        </p>
      ) : null}
      {selectedId ? <span className="sr-only">選択中のピンを記事一覧に表示しています。</span> : null}
    </div>
  )
}

function addMountainMarker(
  leaflet: typeof import('leaflet'),
  markerLayer: import('leaflet').LayerGroup,
  group: MapPinGroup,
  selectedId: string | undefined,
  selectRef: { current: (id: string) => void },
  markerRef: { current: Map<string, { element: HTMLElement; marker: import('leaflet').Marker }> },
) {
  const selected = group.id === selectedId
  const marker = leaflet.marker([group.latitude, group.longitude], {
    alt: `${group.mountainName}の記事を表示`,
    title: group.mountainName,
    zIndexOffset: selected ? 1_000 : 0,
    icon: leaflet.divIcon({
      className: `article-map-pin-wrap${selected ? ' article-map-pin-wrap--selected' : ''}`,
      html: `<span class="article-map-pin" aria-hidden="true"><b>${group.articles.length}</b></span>`,
      iconSize: [40, 48],
      iconAnchor: [20, 45],
    }),
  })
  marker.on('click', () => selectRef.current(group.id))
  marker.addTo(markerLayer)
  const markerElement = marker.getElement()
  if (!markerElement) return
  markerElement.setAttribute('role', 'button')
  markerElement.setAttribute('aria-label', `${group.mountainName}の記事を表示`)
  markerElement.setAttribute('aria-pressed', String(selected))
  markerElement.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    event.stopPropagation()
    selectRef.current(group.id)
  })
  markerRef.current.set(group.id, { element: markerElement, marker })
}

function addClusterMarker(
  leaflet: typeof import('leaflet'),
  markerLayer: import('leaflet').LayerGroup,
  cluster: MapPinCluster,
  map: import('leaflet').Map,
) {
  const marker = leaflet.marker([cluster.latitude, cluster.longitude], {
    alt: `近くの山${cluster.groups.length}か所を拡大`,
    title: `近くの山 ${cluster.groups.length}か所`,
    icon: leaflet.divIcon({
      className: 'article-map-pin-wrap article-map-pin-wrap--cluster',
      html: `<span class="article-map-pin article-map-pin--cluster" aria-hidden="true"><b>${cluster.groups.length}</b></span>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    }),
  })
  const zoomIntoCluster = () => {
    const currentZoom = map.getZoom()
    map.fitBounds([[cluster.south, cluster.west], [cluster.north, cluster.east]], { padding: [54, 54], maxZoom: 14 })
    if (map.getZoom() <= currentZoom) map.setZoom(Math.min(currentZoom + 1, 14))
  }
  marker.on('click', zoomIntoCluster)
  marker.addTo(markerLayer)
  const markerElement = marker.getElement()
  if (!markerElement) return
  markerElement.setAttribute('role', 'button')
  markerElement.setAttribute('aria-label', `近くの山${cluster.groups.length}か所を拡大`)
  markerElement.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    event.stopPropagation()
    zoomIntoCluster()
  })
}
