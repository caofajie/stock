import { normalizeDailySignalStock, normalizeMinuteSignalStock } from './signalStock.js'

const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

export const normalizeTopKStock = (item) => ({
  ...item,
  id: [item.idCard, item.queryDate, item.openDate, item.closeDate].join('-'),
  symbol: String(item.idCard ?? ''),
  name: item.stockName || '--',
  abbr: item.stockName || '--',
  buyTime: item.openDate,
  enterPrice: toNumber(item.openPrice)?.toFixed(2) ?? '--',
  // 榜单展示最终收益，不能使用快照收益或复权价格重新计算。
  priceChange: toNumber(item.finalPnlPct),
})

export const normalizeDailyTopKStock = (item) => {
  const stock = normalizeDailySignalStock(item)
  return {
    ...stock,
    buyTime: item.openDate,
    enterPrice: stock.priceText,
  }
}

export const normalizeMinuteTopKStock = (item) => {
  const stock = normalizeMinuteSignalStock(item)
  return {
    ...stock,
    buyTime: item.openDate,
    enterPrice: stock.priceText,
    signalTime: stock.lastPriceTime,
  }
}

export const formatTopKProfit = (value, showSign = false) => {
  const number = toNumber(value)
  if (number === null) return '--'
  return `${showSign && number > 0 ? '+' : ''}${number.toFixed(2)}%`
}
