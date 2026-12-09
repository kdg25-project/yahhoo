export const categories = [
  { id: 'condition', label: '山のいま' },
  { id: 'season', label: '季節のやま' },
  { id: 'beginner', label: 'はじめての山' },
  { id: 'meal', label: '山めし' },
] as const

export function getCategoryLabel(categoryId: string) {
  return categories.find((category) => category.id === categoryId)?.label ?? 'カテゴリ'
}
