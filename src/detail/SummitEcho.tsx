import { useEffect, useId, useRef, useState } from 'react'

import type { Article } from '../server/article-schema'
import { useReaction } from '../reader/reactions'
import { summitNoteFor } from './summit-notes'
import './summit-echo.css'

type SummitEchoProps = {
  article: Article
  /** Optional editorial note supplied by an article. */
  note?: string
}

export function SummitEcho({ article, note }: SummitEchoProps) {
  const reaction = useReaction(article.id)
  const [echoing, setEchoing] = useState(false)
  const echoFrame = useRef<number | undefined>(undefined)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    if (!echoing) return
    const timeout = window.setTimeout(() => setEchoing(false), 2_800)
    return () => window.clearTimeout(timeout)
  }, [echoing])

  useEffect(() => () => {
    if (echoFrame.current !== undefined) window.cancelAnimationFrame(echoFrame.current)
  }, [])

  function sendEcho() {
    const isSending = !reaction.active
    reaction.toggle()
    if (echoFrame.current !== undefined) window.cancelAnimationFrame(echoFrame.current)
    setEchoing(false)
    if (!isSending) return
    echoFrame.current = window.requestAnimationFrame(() => {
      echoFrame.current = undefined
      setEchoing(true)
    })
  }

  return (
    <section className={`summit-echo${echoing ? ' is-echoing' : ''}`} aria-labelledby={titleId}>
      <div className="summit-echo__scene" aria-hidden="true">
        <svg viewBox="0 0 720 270" preserveAspectRatio="xMidYMid slice" focusable="false">
          <defs>
            <linearGradient id={`${titleId}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#dbeaf0" />
              <stop offset=".62" stopColor="#f2ece0" />
              <stop offset="1" stopColor="#e4cda3" />
            </linearGradient>
            <linearGradient id={`${titleId}-far`} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#9bb3b5" />
              <stop offset="1" stopColor="#739294" />
            </linearGradient>
            <linearGradient id={`${titleId}-near`} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#4f7372" />
              <stop offset="1" stopColor="#315c60" />
            </linearGradient>
          </defs>
          <rect width="720" height="270" fill={`url(#${titleId}-sky)`} />
          <circle cx="548" cy="63" r="25" fill="#fff4cf" opacity=".9" />
          <path d="M0 152 112 100l96 47 106-78 119 91 115-63 172 69v104H0Z" fill={`url(#${titleId}-far)`} opacity=".82" />
          <path d="M0 181 122 128l91 58 98-85 118 96 113-50 178 73v50H0Z" fill={`url(#${titleId}-near)`} />
          <path d="m311 101 16 14-16 13-15-13Z" fill="#e8dfc8" opacity=".82" />
          <path d="M0 224c86-20 144-7 232 14 91 22 141 18 223 1 92-20 158-16 265 4v27H0Z" fill="#254f54" />
          <g fill="#173c43">
            <path d="m45 187 18 58H27Zm35 16 20 52H60Zm559-24 21 67h-43Zm-45 25 17 46h-35Zm84 9 18 44h-37Z" />
          </g>
          <g className="summit-echo__rings" fill="none" stroke="#fff7d8">
            <circle cx="360" cy="137" r="12" />
            <circle cx="360" cy="137" r="31" />
            <circle cx="360" cy="137" r="56" />
          </g>
          <text className="summit-echo__echo-word" x="360" y="98" textAnchor="middle">やっほー！</text>
        </svg>
      </div>
      <div className="summit-echo__content">
        <h2 id={titleId}>山頂からひとこと</h2>
        <p id={descriptionId} className="summit-echo__note">{summitNoteFor(article, note)}</p>
        <button
          type="button"
          className="detail-yahhoo summit-echo__button"
          aria-pressed={reaction.active}
          aria-describedby={descriptionId}
          onClick={sendEcho}
        >
          {reaction.active ? 'やっほー！を送った' : 'やっほー！を送る'}
        </button>
        <span className="sr-only" aria-live="polite">
          {echoing ? '山から、やっほー！とこだまが返りました。' : null}
        </span>
      </div>
    </section>
  )
}
