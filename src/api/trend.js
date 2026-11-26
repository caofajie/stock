import request from '@/utils/request.js'

// 首页市场分类股票列表。
export const getStockSymbol = (data) => {
  return request.post('/api/v1/h5/getStockSymbol', data)
}

// 板块指数明细；不传 industry 和 symbol 时查询顶级明细。
export const getIndexStock = (data) => {
  return request.post('/api/v1/h5/getIndexStock', data)
}

// 板块成份股。
export const getIndexStockDetail = (data) => {
  return request.post('/api/v1/h5/getIndexStockDetail', data)
}


// 日线牛股榜：近60日收益最高的 TopK 股票。
export const queryTopKSymbol = (data) => {
  return request.post('/api/v1/h5/queryTopKSymbol', data)
}

// 日线今日信号：全量分页，buySell 为 0买、1卖。
export const querySuggestSymbol = (data) => {
    return request.post('/api/v1/h5/querySuggestSymbol', data)
}

// 获取指定代码类型的未复权K线数据
export const realStock = (params) => {
    return request.get('/api/v1/h5/detailReal', {params})
}

export const getStockHourKline = (params) => {
  return request.get('/api/v1/h5/getStockHourKline', { params })
}

export const getStrategyHourData = (params) => {
  return request.get('/api/v1/h5/getStrategyHourData', { params })
}

// 获取指定周期的标的行情，type：0 日线，1 小时线，默认日线。
export const stockKline = (params) => {
    const date = new Date()
    const rq = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
    return request.get('/api/v1/h5/stock', { params: { type: 0, ...params, rq } })
}

// 股票搜索（代码/名称）
export const stockList = (params) => {
  return request.get('/api/v1/h5/stockList', { params })
}

// 买卖点
export const tradePoint = (params) => {
  // return request.get('/api/v1/h5/strategyData', { params: { ...params, strategy: 5, lineType: 9, viewCount: 250 } })
  return request.get('/api/v1/h5/strategyData', { params: { ...params, viewCount: 250 } })
}

// 发力点
export const powerPoint = (params) => {
  return request.get('/api/v1/h5/strategyData', { params: { ...params, viewCount: 250 } })
  // return request.get('/api/v1/h5/strategyData', { params: { ...params, strategy: 0, lineType: 9, viewCount: 250 } })
}

// 信号回顾
export const signalReview = (params) => {
  return request.get('/api/v1/h5/signalReview', { params })
}

// 日线往期记录：buySell 为 0=D信号、1=K信号。
export const queryBuyStock = (data) => {
  return request.post('/api/v1/h5/queryBuyStock', data)
}

// 小时今日信号：全量分页，buySell 为 0买、1卖。
export const querySuggestMinuteSymbol = (data) => {
  return request.post('/api/v1/h5/querySuggestMinuteSymbol', data)
}

// 小时往期记录：buySell 为 0=D信号、1=K信号。
export const queryMinuteBuyStock = (data) => {
  return request.post('/api/v1/h5/queryMinuteBuyStock', data)
}

// 小时牛股榜：近60日收益最高的 TopK 股票。
export const queryMinuteTopKSymbol = (data) => {
  return request.post('/api/v1/h5/queryMinuteTopKSymbol', data)
}
