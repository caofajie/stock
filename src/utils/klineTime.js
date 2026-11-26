const digits = (value) => String(value ?? '').replace(/\D/g, '')

// 交易时间统一使用北京时间字符串，避免浏览器时区影响小时线对齐。
export const klineTimeKey = (record, hourly = false) => {
  const id = digits(record.id)
  const date = digits(record.timeStamp || record.date)
  if (!hourly) return (date || id).slice(0, 8)
  if (date.length >= 14) return date.slice(0, 14)
  if (id.length === 14) return id
  const time = digits(record.time)
  if (time.length >= 14) return time.slice(0, 14)
  const day = (date.length === 8 ? date : id.length === 8 ? id : '')
  if (day && time.length > 0 && time.length <= 6) {
    // HH:mm / HHmm 与接口的 HHmmss 均补齐为六位时间。
    const clock = time.length <= 4 ? time.padStart(4, '0') + '00' : time.padStart(6, '0')
    return day + clock
  }
  // 兼容秒/毫秒 Unix 时间戳；以 UTC+8 格式化，不依赖宿主时区。
  if (id.length === 10 || id.length === 13) {
    const timestamp = Number(id) * (id.length === 10 ? 1000 : 1)
    return new Date(timestamp + 8 * 3600000).toISOString().slice(0, 19).replace(/\D/g, '')
  }
  return ''
}

export const formatKlineTime = (key) => {
  if (!key) return ''
  const date = `${key.slice(0, 4)}-${key.slice(4, 6)}-${key.slice(6, 8)}`
  return key.length > 8 ? `${date} ${key.slice(8, 10)}:${key.slice(10, 12)}` : date
}
