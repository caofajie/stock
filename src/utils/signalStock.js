const numberValue = (value) => {
  if (value == null || String(value).trim() === '') return null
  const number = Number(String(value).trim().replace(/%$/, '').trim())
  return Number.isFinite(number) ? number : null
}

// 兼容今日信号接口的新旧股票字段，缺失的信号信息使用占位符。
export const normalizeSignalStock = (item) => {
  const symbol = String(item.symbol || item.idCard || '').trim()
  const price = item.close ?? item.price
  const priceChange = numberValue(item.pctChange ?? item.priceChange)
  return {
    ...item,
    id: item.id ?? symbol,
    symbol,
    abbr: item.abbr || item.chiname || '--',
    lastPriceTime: item.lastPriceTime || (item.date ? String(item.date).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1/$2/$3') : '--'),
    boardSector: item.boardSector || '--',
    price: price === null || price === undefined || price === '' ? '--' : price,
    priceText: numberValue(price)?.toFixed(2) ?? '--',
    priceChange,
    priceChangeText: priceChange === null ? '--' : `${priceChange > 0 ? '+' : ''}${priceChange.toFixed(2)}%`,
  }
}

// 日线今日信号使用开仓原价和接口收益率，不使用后复权价格推算。
export const normalizeDailySignalStock = (item, isSell = false) => {
  const symbol = String(item.idCard ?? '').trim()
  const date = isSell ? item.closeDate || item.openDate : item.openDate
  const priceChange = numberValue(item.pnlPct)
  return {
    ...item,
    id: [symbol, item.openDate, item.closeDate].join('-'),
    symbol,
    name: item.stockName || '--',
    abbr: item.stockName || '--',
    lastPriceTime: date ? String(date).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1/$2/$3') : '--',
    boardSector: item.sectorName || '--',
    price: numberValue(item.openPrice) ?? '--',
    priceText: numberValue(item.openPrice)?.toFixed(2) ?? '--',
    priceChange,
    priceChangeText: priceChange === null ? '--' : `${priceChange > 0 ? '+' : ''}${priceChange.toFixed(2)}%`,
  }
}

export const normalizeMinuteSignalStock = (item, isSell = false) => {
  const stock = normalizeDailySignalStock(item, isSell)
  const time = String((isSell ? item.closeTime : item.openTime) ?? '').trim()
  const paddedTime = /^\d{1,6}$/.test(time) ? time.padStart(6, '0') : time
  return {
    ...stock,
    id: [stock.symbol, item.openDate, item.openTime, item.closeDate, item.closeTime].join('-'),
    lastPriceTime: /^\d{6}$/.test(paddedTime)
      ? paddedTime.replace(/^(\d{2})(\d{2})(\d{2})$/, '$1:$2:$3')
      : time || '--',
    price: stock.priceText,
  }
}
