import { useEffect, useState } from 'react'

let editorToken = ''
const listeners = new Set<() => void>()

export function setEditorToken(token: string) {
  editorToken = token.trim()
  listeners.forEach((listener) => listener())
}

export function clearEditorToken() {
  editorToken = ''
  listeners.forEach((listener) => listener())
}

export function getEditorToken() {
  return editorToken
}

export function useEditorToken() {
  const [token, setToken] = useState(getEditorToken)

  useEffect(() => {
    const refresh = () => setToken(getEditorToken())
    listeners.add(refresh)
    return () => {
      listeners.delete(refresh)
    }
  }, [])

  return token
}
