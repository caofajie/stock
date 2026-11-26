const formatNumber = (value) => {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number.toFixed(2) : null
}

const formatTime = (value) => {
  const time = String(value ?? '').padStart(6, '0')
  return /^\d{6}$/.test(time) && value !== null && value !== undefined && value !== ''
    ? `${time.slice(0, 2)}:${time.slice(2, 4)}:${time.slice(4, 6)}`
    : '--'
}

// 同一股票可能有多次交易，用完整开平仓时间区分记录。
export const normalizeMinuteHistory = (item) => ({
  ...item,
  id: [item.idCard, item.openDate, item.openTime, item.closeDate, item.closeTime].join('-'),
  symbol: String(item.idCard ?? ''),
  name: item.stockName || '--',
  abbr: item.stockName || '--',
  openTimeText: formatTime(item.openTime),
  closeTimeText: formatTime(item.closeTime),
  enterPrice: formatNumber(item.openPrice) ?? '--',
  priceChange: formatNumber(item.pnlPct),
})
