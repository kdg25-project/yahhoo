export type InlinePart = { type: 'text'; value: string } | { type: 'link'; label: string; href: string }
export type MarkdownBlock =
  | { type: 'heading2' | 'heading3' | 'paragraph'; value: string }
  | { type: 'image'; alt: string; src: string }
  | { type: 'quote'; value: string }

export function markdownBlocks(body: string): MarkdownBlock[] {
  return body
    .replace(/\r\n?/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const image = /^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/.exec(block)
      if (image) return { type: 'image' as const, alt: image[1], src: image[2] }
      if (/^>\s?/.test(block))
        return {
          type: 'quote' as const,
          value: block
            .split('\n')
            .map((line) => line.replace(/^>\s?/, ''))
            .join('\n'),
        }
      if (block.startsWith('### ')) return { type: 'heading3' as const, value: block.slice(4) }
      if (block.startsWith('## ')) return { type: 'heading2' as const, value: block.slice(3) }
      return { type: 'paragraph' as const, value: block }
    })
}

export function markdownInlineParts(value: string): InlinePart[] {
  const result: InlinePart[] = []
  const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g
  let cursor = 0
  let match: RegExpExecArray | null
  while ((match = linkPattern.exec(value))) {
    if (match.index > cursor) result.push({ type: 'text', value: value.slice(cursor, match.index) })
    result.push({ type: 'link', label: match[1], href: match[2] })
    cursor = match.index + match[0].length
  }
  if (cursor < value.length) result.push({ type: 'text', value: value.slice(cursor) })
  return result.length ? result : [{ type: 'text', value }]
}

export function extractSummitNote(blocks: readonly MarkdownBlock[]) {
  let note: string | undefined
  const content: MarkdownBlock[] = []

  for (const block of blocks) {
    if (!note && block.type === 'quote' && /^山頂からひとこと(?:\s|$)/.test(block.value)) {
      const value = block.value.replace(/^山頂からひとこと\s*/, '').trim()
      if (value) note = value
      continue
    }
    content.push(block)
  }

  return { note, content }
}
