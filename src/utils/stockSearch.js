export const displayStockSymbol = (symbol) => (
  String(symbol ?? '') === '999999' ? '000001' : String(symbol ?? '')
)

export const buildStockSearchResults = (records, query) => {
  const results = records.map((record) => {
    const symbol = String(record.symbol || record.idCard || '').trim()
    const abbr = record.abbr || record.chiname || record.name || record.stockName || symbol
    return { ...record, symbol: symbol === '999999' || abbr === '上证指数' ? '999999' : symbol, abbr }
  }).filter((record) => record.symbol)

  if (query.trim() === '000001') {
    return [
      { symbol: '000001', abbr: '平安银行' },
      { symbol: '999999', abbr: '上证指数' },
      ...results.filter((record) => !['000001', '999999'].includes(record.symbol)),
    ]
  }
  if (query.trim() === '999999' || query.trim() === '上证指数') {
    results.unshift({ symbol: '999999', abbr: '上证指数' })
  }
  return results.filter((record, index) => results.findIndex((other) => other.symbol === record.symbol) === index)
}
