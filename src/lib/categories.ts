export const categories = [
  { id: 'condition', label: '山のいま' },
  { id: 'season', label: '季節のやま' },
  { id: 'beginner', label: 'はじめての山' },
  { id: 'meal', label: '山めし' },
  { id: 'gear', label: 'ギア部' },
  { id: 'after-hike', label: '下山後のおたのしみ' },
  { id: 'rumor', label: '山のうわさ' },
] as const

export type CategoryId = (typeof categories)[number]['id']

export function getCategoryLabel(categoryId: string) {
  return categories.find((category) => category.id === categoryId)?.label ?? 'カテゴリ'
}
