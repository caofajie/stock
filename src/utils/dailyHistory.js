import { normalizeTopKStock } from './topKStock.js'

const formatDate = (value) => (
  value ? String(value).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1/$2/$3') : '--'
)

export const normalizeDailyHistory = (item) => {
  const stock = normalizeTopKStock(item)
  const pnlPct = item.pnlPct === null || item.pnlPct === undefined || item.pnlPct === ''
    ? null
    : Number(item.pnlPct)
  return {
    ...stock,
    buyTime: formatDate(item.openDate),
    sellTime: formatDate(item.closeDate),
    priceChange: pnlPct !== null && Number.isFinite(pnlPct) ? pnlPct.toFixed(2) : null,
  }
}
