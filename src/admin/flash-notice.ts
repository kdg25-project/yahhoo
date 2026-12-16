let notice = ''

export function setFlashNotice(value: string) {
  notice = value
}

export function consumeFlashNotice() {
  const value = notice
  notice = ''
  return value
}
