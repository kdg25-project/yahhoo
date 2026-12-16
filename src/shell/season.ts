export const seasons = ['spring', 'summer', 'autumn', 'winter'] as const
export type Season = (typeof seasons)[number]

export function getSeason(value: unknown): Season {
  if (typeof value === 'string' && seasons.includes(value as Season)) return value as Season
  const month = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', month: 'numeric' }).formatToParts(new Date()).find((part) => part.type === 'month')?.value
  const number = Number(month)
  if (number >= 3 && number <= 5) return 'spring'
  if (number >= 6 && number <= 8) return 'summer'
  if (number >= 9 && number <= 11) return 'autumn'
  return 'winter'
}
