import { useCallback, useEffect, useState } from 'react'

const storagePrefix = 'yahhoo:reaction:'
const reactionChangedEvent = 'yahhoo:reaction-changed'

function readReaction(id: string) {
  try {
    return window.localStorage.getItem(`${storagePrefix}${id}`) === '1'
  } catch {
    return false
  }
}

export function useReaction(id: string): { active: boolean; toggle: () => void } {
  const [active, setActive] = useState(() => typeof window !== 'undefined' && readReaction(id))

  useEffect(() => {
    const update = () => setActive(readReaction(id))
    window.addEventListener('storage', update)
    window.addEventListener(reactionChangedEvent, update)
    return () => {
      window.removeEventListener('storage', update)
      window.removeEventListener(reactionChangedEvent, update)
    }
  }, [id])

  const toggle = useCallback(() => {
    const next = !readReaction(id)
    try {
      window.localStorage.setItem(`${storagePrefix}${id}`, next ? '1' : '0')
    } catch {
      // Local storage can be unavailable in private or restricted browsing modes.
    }
    setActive(next)
    window.dispatchEvent(new Event(reactionChangedEvent))
  }, [id])

  return { active, toggle }
}
