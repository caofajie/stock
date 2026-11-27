<template>
  <div ref="topRef" :class="['stock-detail', { 'stock-detail--embedded': embedded }]">
    <!-- 顶部导航 -->
    <van-nav-bar v-if="!embedded" :title="item.abbr || '股票详情'" left-arrow @click-left="$router.back()" :style="{ '--van-nav-bar-icon-color': '#815D34' }" />

    <!-- 搜索框 -->
    <StockSearch v-if="!embedded" @select="onSelectResult" />

    <!-- 基础信息卡片 -->
    <div class="basic-card">
      <!-- 顶部：股票名称 + 代码 | 提醒 -->
      <div class="basic-top">
        <div class="basic-name-wrap">
          <span class="basic-abbr" :title="item.abbr">{{ item.abbr || '--' }}</span>
          <span class="basic-symbol">{{ displayStockSymbol(item.symbol) || '--' }}</span>
        </div>
        <div v-if="!embedded" class="basic-remind" @click="onRemind">
          <span>提醒</span>
          <van-icon name="arrow" size="12" />
        </div>
      </div>
      <!-- 底部：现价 + 涨跌幅 | 加自选 -->
      <div class="basic-bottom">
        <div class="basic-price-wrap">
          <span class="basic-price"><span class="basic-label">{{ selectedDate ? '收盘价' : '现价' }}</span><span :class="priceClass">{{ currentQuote.price ?? '--' }}</span></span>
          <span class="basic-change"><span class="basic-label">涨跌幅</span><span :class="priceClass">{{ currentQuote.priceChange == null ? '--' : `${formatSign(currentQuote.priceChange)}%` }}</span></span>
        </div>
        <div v-if="!embedded" class="basic-fav" @click="onAddFavorite">
          <van-icon name="add" size="14" />
          <span>加自选</span>
        </div>
      </div>
      <div v-if="selectedDate" class="quote-time">{{ formatKlineTime(selectedDate) }}</div>
    </div>

    <!-- 走势图区域 -->
    <div class="chart-section">
      <div v-if="!embedded" class="chart-period-tabs" role="tablist" aria-label="K线周期">
        <button v-for="period in chartPeriods" :key="period.value" type="button" role="tab"
          :aria-selected="activePeriod === period.value" :class="{ active: activePeriod === period.value }"
          @click="activePeriod = period.value">{{ period.label }}</button>
      </div>
      <div v-if="embedded" class="chart-period">日线</div>
      <div v-if="stockLoading" class="chart-placeholder"><van-loading size="22" color="#b88845">加载中...</van-loading></div>
      <v-chart ref="chartComp" v-else-if="klineData.length" :option="chartOption" autoresize :class="['kline-chart', { 'kline-chart--compact': !hasVolumeData }]" @datazoom="onDataZoom" @click="onChartClick" @rendered="queueStrategySync" @finished="queueStrategySync" />
      <div v-else-if="stockFailed" class="chart-placeholder chart-error">
        <span>K线数据加载失败</span><button type="button" @click="fetchStockData(activeStockSymbol)">重新加载</button>
      </div>
      <div v-else class="chart-placeholder">{{ isHourly ? '暂无小时K线数据' : '暂无K线数据' }}</div>
    </div>

    <!-- 趋势掘金 -->
    <div class="signal-summary">
      <div class="signal-summary-head">
        <span class="signal-tag">趋势掘金222</span>
        <button type="button" class="signal-help" aria-label="查看趋势掘金说明" aria-haspopup="dialog" @click="showSignalHelp = true">
          <van-icon name="question-o" size="16" />
        </button>
      </div>
    </div>
    <van-dialog v-model:show="showSignalHelp" title="趋势掘金说明" aria-label="趋势掘金说明" confirm-button-text="我知道了" confirm-button-color="#815D34" close-on-click-overlay>
      <div class="signal-help-content">
        <span class="signal-group">
          <svg class="signal-help-icon signal-help-icon--direction" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3 18 17H2Z" /></svg>
          <span class="signal-item signal-desc">方向:红色看涨/绿色看跌</span>
        </span>
        <span class="signal-group">
          <svg class="signal-help-icon signal-help-icon--power" viewBox="0 0 20 20" aria-hidden="true"><path d="M12 2 3 11H9L8 18 17 8H11Z" /></svg>
          <span class="signal-item signal-desc">力量:金色力量大/灰色力量小</span>
        </span>
      </div>
    </van-dialog>

    <!-- 买卖点 -->
    <div class="strategy-section">
      <div v-if="hasStrategySignals" class="strategy-grid" :style="{ '--slot-count': strategySlots.length }">
        <div class="strategy-lane">
          <i class="triangle-red strategy-head">▲</i>
          <div class="strategy-track">
            <div v-for="slot in strategySlots" :key="'direction-' + slot.id" class="strategy-cell" :data-time="slot.id" :style="{ left: slot.x + 'px' }">
              <i
                v-if="slot.signal"
                class="strategy-dot"
                :class="slot.signal.direction === 'up' ? 'dot-direction-up' : 'dot-direction-down'"
              ></i>
            </div>
          </div>
        </div>
        <div class="strategy-lane">
          <i class="icon-lightning strategy-head">⚡︎</i>
          <div class="strategy-track">
            <div v-for="slot in strategySlots" :key="'power-' + slot.id" class="strategy-cell" :data-time="slot.id" :style="{ left: slot.x + 'px' }">
              <i
                v-if="slot.signal"
                class="strategy-dot"
                :class="slot.signal.power === 'strong' ? 'dot-power-strong' : 'dot-power-weak'"
              ></i>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="strategy-empty">暂无买卖点数据</div>
    </div>

     <!-- 仓位展示 -->
    <div class="position-desc">用户总仓位：根据上证指数走势建议用户总仓位管理</div>
    <div class="position-section">
      <span class="position-label">用户总仓位:</span>
      <span class="position-badge" :class="{ 'badge-empty': indexPositionStatus === 'empty', 'badge-inactive': indexPositionStatus !== 'empty' }">轻仓</span>
      <span class="position-badge" :class="{ 'badge-light': indexPositionStatus === 'light', 'badge-inactive': indexPositionStatus !== 'light' }">半仓</span>
      <span class="position-badge" :class="{ 'badge-heavy': indexPositionStatus === 'heavy', 'badge-inactive': indexPositionStatus !== 'heavy' }">重仓</span>
    </div>
    <!-- <div class="position-tip">选中空仓、轻仓和加仓的其中一个其它两个置灰</div> -->

    <!-- 当前股票信息与交易操作 -->
    <div class="index-track-card" v-if="!embedded && !isShanghaiIndex">
      <div class="index-track-left">
        <div class="basic-name-wrap">
          <span class="basic-abbr" :title="item.abbr">{{ item.abbr || '--' }}</span>
          <span class="basic-symbol">{{ displayStockSymbol(item.symbol) || '--' }}</span>
        </div>
        <div class="basic-price-wrap">
          <span class="basic-price"><span class="basic-label">{{ selectedDate ? '收盘价' : '现价' }}</span><span :class="priceClass">{{ currentQuote.price ?? '--' }}</span></span>
          <span class="basic-change"><span class="basic-label">涨跌幅</span><span :class="priceClass">{{ currentQuote.priceChange == null ? '--' : `${formatSign(currentQuote.priceChange)}%` }}</span></span>
        </div>
      </div>
      <div class="index-track-actions">
        <span class="index-tag tag-buy" @click="onBuy">买入</span>
        <span class="index-tag tag-sell" @click="onSell">卖出</span>
        <span class="index-cancel" @click="onCancelOrder">撤单</span>
      </div>
    </div>


    <!-- 信号回顾(一年) -->
    <div v-if="false" class="review-section">
      <div class="review-title">信号回顾(一年)</div>
      <!-- 列表头部 -->
      <div class="review-table-header">
        <!-- <span>进出价位</span>
        <span>持有时间</span>
        <span>涨跌幅</span> -->
        <span>买入时间</span>
        <span>卖出时间</span>
        <span>持有时间</span>
        <span>收益</span>
      </div>
      <!-- 列表内容 -->
      <div v-if="reviewList.length > 0" class="review-list">
        <div v-for="r in reviewList" :key="r.id" class="review-item">
          <span class="col-cell">{{ formatDate(r.buyTime) }}</span>
          <span class="col-cell">{{ r.sellTime ? formatDate(r.sellTime) : '持有中' }}</span>
          <span class="col-cell">{{ calcDays(r.buyTime, r.sellTime) }}天</span>
          <span class="col-total" :class="priceChangeClass(r.priceChange)">{{ formatSign(r.priceChange) }}%</span>
        </div>
      </div>
      <div v-else class="review-empty">暂无信号回顾数据</div>
    </div>

    <SectorConstituents v-if="!embedded && isSectorDetail" :key="activeStockSymbol" :symbol="activeStockSymbol" @select="onSelectConstituent" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { use } from 'echarts/core'
import { CandlestickChart, BarChart, ScatterChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, DataZoomComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import { CanvasRenderer } from 'echarts/renderers'
import { realStock, tradePoint, signalReview, stockKline, getStockHourKline, getStrategyHourData } from '@/api/trend.js'
import { klineTimeKey, formatKlineTime } from '@/utils/klineTime.js'
import StockSearch from '@/components/StockSearch.vue'
import SectorConstituents from '@/components/SectorConstituents.vue'
import { useRoute, useRouter } from 'vue-router'
import { displayStockSymbol } from '@/utils/stockSearch.js'

use([CandlestickChart, BarChart, ScatterChart, GridComponent, TooltipComponent, DataZoomComponent, CanvasRenderer])

const props = defineProps({
  embedded: { type: Boolean, default: false },
  stock: { type: Object, default: null },
})
const route = useRoute()
const router = useRouter()
// 同一路由组件内浏览成份股后返回时，保留板块名称和类型。
const detailItems = new Map()

const topRef = ref(null)
const chartComp = ref(null)
const showSignalHelp = ref(false)
const item = ref({})
const indexItem = ref({})
const klineData = ref([])
const stockQuote = ref(null)
const stockLoading = ref(true)
const stockFailed = ref(false)
const chartPeriods = [{ label: '日线', value: 'daily' }, { label: '小时', value: 'hourly' }]
const activePeriod = ref(!props.embedded && route.query.period === 'hourly' ? 'hourly' : 'daily')
const isHourly = computed(() => activePeriod.value === 'hourly')
const tradePointData = ref([])
const indexTradePointData = ref([])
const activeStockSymbol = ref('')
const isSectorDetail = computed(() => item.value.isSector === true || ['3', '4', '5'].includes(String(item.value.secType)) || /^801\d{3}$/.test(activeStockSymbol.value))
const selectedDate = ref(null)  // 选中的 K 线日期，null 表示跟随滚动
let chartInstance = null      // ECharts 实例
let lastChartInstance = null  // 用于判断 chart 实例是否已变更
let stockDataRequestId = 0
let stockInfoRequestId = 0

const quoteNumber = (value) => {
  if (value == null || String(value).trim() === '') return null
  const number = Number(String(value).trim().replace(/%$/, ''))
  return Number.isFinite(number) ? number : null
}

// 点击K线后优先展示该时间点的收盘价；未选中时使用当前周期最新行情。
const currentQuote = computed(() => {
  const selectedIndex = selectedDate.value
    ? klineData.value.findIndex(row => row.timeKey === selectedDate.value)
    : -1
  const hasSelection = selectedIndex >= 0
  const index = hasSelection ? selectedIndex : klineData.value.length - 1
  const latest = klineData.value[index]
  const previous = klineData.value[index - 1]
  const infoPrice = hasSelection ? null
    : (quoteNumber(stockQuote.value?.price) ?? quoteNumber(stockQuote.value?.kline?.close))
  const price = infoPrice ?? quoteNumber(latest?.close)
  const preclose = quoteNumber(latest?.preclose)
  const referencePrice = isHourly.value
    ? quoteNumber(previous?.close)
    : (preclose > 0 ? preclose : quoteNumber(previous?.close))
  const infoChange = infoPrice == null ? null : quoteNumber(stockQuote.value?.priceChange)
  const priceChange = infoChange ?? (price != null && referencePrice > 0
    ? Number(((price - referencePrice) / referencePrice * 100).toFixed(2))
    : null)
  return { price, priceChange }
})

const normalizeTradePointData = (data, hourly = false) => {
  const list = Array.isArray(data) ? data : (Array.isArray(data?.chartData) ? data.chartData : [])
  return list.map((d) => {
    const value = Number(d.value)
    const timeStamp = klineTimeKey(d, hourly)
    const isUpDirection = value === 1 || value === 2
    const isDownDirection = value === 3 || value === 4
    const isStrongPower = value === 1 || value === 3
    const isWeakPower = value === 2 || value === 4

    if (!timeStamp || (!isUpDirection && !isDownDirection) || (!isStrongPower && !isWeakPower)) {
      return null
    }

    return {
      ...d,
      value,
      timeStamp,
      direction: isUpDirection ? 'up' : 'down',
      power: isStrongPower ? 'strong' : 'weak',
      buyFlag: isUpDirection ? 1 : -1,
      powerFlag: isStrongPower ? 1 : -1,
    }
  }).filter(Boolean).sort((a, b) => a.timeStamp.localeCompare(b.timeStamp))
}

const fetchStockData = async (symbol) => {
  const normalizedSymbol = String(symbol ?? '').trim()
  const requestId = ++stockDataRequestId
  const hourly = isHourly.value
  stockLoading.value = true
  stockFailed.value = false
  clearTimeout(zoomTimer)
  clickLock = false
  chartInstance = null
  lastChartInstance = null
  klineData.value = []
  strategyPositions.value = []
  tradePointData.value = []
  reviewList.value = []
  zoomRange.value = { start: '', end: '' }
  activeStockSymbol.value = normalizedSymbol
  selectedDate.value = null
  const [klineRes, tradeRes, reviewRes] = await Promise.allSettled([
    hourly ? getStockHourKline({ symbol: normalizedSymbol, viewCount: 250 }) : realStock({ type: 'K1D', symbol: normalizedSymbol, viewCount: 250 }),
    hourly ? getStrategyHourData({ symbol: normalizedSymbol, viewCount: 250 }) : tradePoint({ symbol: normalizedSymbol }),
    hourly ? Promise.resolve(null) : signalReview({ symbol: normalizedSymbol }),
  ])

  if (requestId !== stockDataRequestId || normalizedSymbol !== activeStockSymbol.value) return
  stockLoading.value = false

  // K 线数据
  if (klineRes.status === 'fulfilled') {
    const rows = klineRes.value.data?.data || klineRes.value.data || []
    klineData.value = (Array.isArray(rows) ? rows : []).map((row) => ({ ...row, timeKey: klineTimeKey(row, hourly) }))
      .filter((row) => row.timeKey).sort((a, b) => a.timeKey.localeCompare(b.timeKey))
    // 初始仅展示最新21条，与走势图 dataZoom 保持一致
    const len = klineData.value.length
    if (len > 21) {
      const startPct = Math.max(0, 100 - (21 / len) * 100)
      const si = Math.round(startPct / 100 * (len - 1))
      zoomRange.value = {
        start: klineData.value[si]?.timeKey || '',
        end: klineData.value[len - 1]?.timeKey || '',
      }
    } else {
      zoomRange.value = {
        start: klineData.value[0]?.timeKey || '',
        end: klineData.value[len - 1]?.timeKey || '',
      }
    }
  } else {
    stockFailed.value = true
    klineData.value = []
    zoomRange.value = { start: '', end: '' }
  }

  // 买卖点
  if (tradeRes.status === 'fulfilled') {
    const d = tradeRes.value.data?.data ?? tradeRes.value.data
    tradePointData.value = normalizeTradePointData(d, hourly)
  } else {
    tradePointData.value = []
  }

  // 信号回顾
  if (reviewRes.status === 'fulfilled' && reviewRes.value) {
    reviewList.value = reviewRes.value.data?.data || reviewRes.value.data || []
  } else {
    reviewList.value = []
  }
}

const fetchStockInfo = (symbol) => {
  const normalizedSymbol = String(symbol ?? '').trim()
  const requestId = ++stockInfoRequestId
  const period = activePeriod.value
  stockQuote.value = null
  stockKline({ symbol: normalizedSymbol, type: isHourly.value ? 1 : 0 }).then(res => {
    if (requestId !== stockInfoRequestId || normalizedSymbol !== activeStockSymbol.value || period !== activePeriod.value) return
    const d = res.data?.data
    if (d && !Array.isArray(d)) {
      stockQuote.value = d
      item.value = {
        ...item.value,
        abbr: d.abbr || d.chiname || item.value.abbr,
        symbol: normalizedSymbol,
        price: quoteNumber(d.price) ?? quoteNumber(d.kline?.close),
        priceChange: quoteNumber(d.priceChange),
      }
      if (!props.embedded) sessionStorage.setItem('stockDetail', JSON.stringify(item.value))
    }
  }).catch(err => {
    if (requestId !== stockInfoRequestId || normalizedSymbol !== activeStockSymbol.value) return
    console.error('stockKline 请求失败:', err)
  })
}

const onSelectResult = (result) => {
  if (item.value.symbol) detailItems.set(item.value.symbol, { ...item.value })
  item.value = { ...result, price: '', priceChange: null }
  sessionStorage.setItem('stockDetail', JSON.stringify(item.value))
  fetchStockData(result.symbol)
  fetchStockInfo(result.symbol)
}

const onSelectConstituent = (stock) => {
  sessionStorage.setItem('stockDetail', JSON.stringify(stock))
  if (String(route.params.symbol) === stock.symbol) onSelectResult(stock)
  else router.push({ name: 'StockDetail', params: { symbol: stock.symbol } })
  topRef.value?.scrollIntoView({ block: 'start', behavior: 'instant' })
}

watch(() => route.params.symbol, (symbol) => {
  if (props.embedded || route.name !== 'StockDetail' || !symbol || symbol === activeStockSymbol.value) return
  let cached
  try { cached = JSON.parse(sessionStorage.getItem('stockDetail') || 'null') } catch { /* 使用路由代码加载 */ }
  onSelectResult(detailItems.get(symbol) || (cached?.symbol === symbol ? cached : { symbol }))
})

watch(activePeriod, () => {
  if (activeStockSymbol.value) {
    fetchStockData(activeStockSymbol.value)
    fetchStockInfo(activeStockSymbol.value)
  }
})

// candle: [open, close, low, high]
const candleData = computed(() =>
  klineData.value.map(d => [d.open, d.close, d.low, d.high])
)

// 日期标签
const dateLabels = computed(() =>
  klineData.value.map(d => formatKlineTime(d.timeKey))
)

// 成交量
const hasVolumeData = computed(() => klineData.value.some(row => Number.isFinite(Number(row.volume)) && Number(row.volume) > 0))
const volumeData = computed(() =>
  klineData.value.map((d, i) => {
    const vol = Number(d.volume) || 0
    const changeColor = i > 0 ? d.close >= klineData.value[i - 1].close : true
    return [i, vol, changeColor ? 1 : -1]
  })
)

const isShanghaiIndex = computed(() => activeStockSymbol.value === '999999')

// 日线、小时线共用 bs 标记：3(D)|2(+) 做多(红/下方) / -3(K)|-2(-) 做空(蓝/上方)
const bsScatterData = computed(() => {
  if (isShanghaiIndex.value) return []

  return klineData.value
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => [3, 2, -3, -2].includes(Number(d.bs)))
    .map(({ d, i }) => {
      const date = formatKlineTime(d.timeKey)
      const bs = Number(d.bs)
      const isLong = bs > 0
      const bsLabel = { 3: 'D', 2: '+', '-3': 'K', '-2': '-' }[bs]
      return {
        value: [date, isLong ? d.low : d.high],
        symbol: 'roundRect',
        symbolSize: [18, 14],
        symbolOffset: [0, isLong ? '100%' : '-100%'],
        itemStyle: {
          color: isLong ? '#ee3f4d' : '#2196f3',
          borderColor: isLong ? '#ee3f4d' : '#2196f3',
        },
        label: {
          show: true,
          formatter: bsLabel,
          color: '#fff',
          fontSize: 10,
          fontWeight: 'bold',
        },
      }
    })
})

const chartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'cross' },
    formatter: (params) => {
      if (!params || !params.length) return ''
      const date = params[0].axisValue
      let html = `<div style="font-weight:600;margin-bottom:4px">${date}</div>`
      params.forEach(p => {
        if (p.seriesType === 'candlestick') {
          const raw = klineData.value[p.dataIndex]
          const isUp = raw && Number(raw.close) >= Number(raw.open)
          // const name = isUp ? 'K线' : 'D线'
          const color = isUp ? '#ee3f4d' : '#0ba360'
          // html += `<div style="color:${color}">${name}</div>`
          html += `<div style="color:${color}"></div>`

          html += `<div>开: ${raw?.open ?? '-'}</div>`
          html += `<div>收: ${raw?.close ?? '-'}</div>`
          html += `<div>低: ${raw?.low ?? '-'}</div>`
          html += `<div>高: ${raw?.high ?? '-'}</div>`
        }
        if (p.seriesType === 'bar') {
          html += `<div>量: ${p.data?.[1] ?? ''}</div>`
        }
      })
      return html
    },
  },
  grid: [
    { left: '8%', right: '4%', top: 16, ...(hasVolumeData.value ? { height: '60%' } : { bottom: 32 }) },
    ...(hasVolumeData.value ? [{ left: '8%', right: '4%', top: '78%', height: '16%' }] : []),
  ],
  xAxis: [
    {
      type: 'category',
      data: dateLabels.value,
      axisLabel: { fontSize: 10, color: '#888', formatter: (value) => isHourly.value ? value.slice(5).replace(' ', '\n') : value },
      axisLine: { lineStyle: { color: '#e0e0e0' } },
      gridIndex: 0,
    },
    ...(hasVolumeData.value ? [{
      type: 'category',
      data: dateLabels.value,
      axisLabel: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      gridIndex: 1,
    }] : []),
  ],
  yAxis: [
    {
      type: 'value',
      scale: true,
      axisLabel: { fontSize: 10, color: '#888' },
      splitLine: { lineStyle: { color: '#f0f0f0' } },
      gridIndex: 0,
    },
    ...(hasVolumeData.value ? [{
      type: 'value',
      axisLabel: { show: false },
      splitLine: { show: false },
      gridIndex: 1,
    }] : []),
  ],
  dataZoom: [
    {
      type: 'inside',
      xAxisIndex: hasVolumeData.value ? [0, 1] : [0],
      start: Math.max(0, 100 - (21 / klineData.value.length) * 100),
      end: 100,
      maxSpan: 100 - Math.max(0, 100 - (21 / klineData.value.length) * 100),
    },
  ],
  series: [
    {
      name: 'K线',
      type: 'candlestick',
      data: candleData.value,
      xAxisIndex: 0,
      yAxisIndex: 0,
      itemStyle: {
        color: '#ee3f4d',
        color0: '#0ba360',
        borderColor: '#ee3f4d',
        borderColor0: '#0ba360',
      },
    },
    {
      name: 'BS标记',
      type: 'scatter',
      data: bsScatterData.value,
      xAxisIndex: 0,
      yAxisIndex: 0,
      z: 2,
    },
    ...(hasVolumeData.value ? [{
      name: '成交量',
      type: 'bar',
      data: volumeData.value,
      xAxisIndex: 1,
      yAxisIndex: 1,
      itemStyle: {
        color: (params) => params.data?.[2] === 1 ? '#ee3f4d' : '#0ba360',
      },
    }] : []),
  ],
}))

const fetchIndexPositionData = async () => {
  const [tradeRes, infoRes] = await Promise.allSettled([
    tradePoint({ symbol: '999999' }),
    stockKline({ symbol: '999999', type: 0 }),
  ])
  if (tradeRes.status === 'fulfilled') {
    const d = tradeRes.value.data?.data ?? tradeRes.value.data
    indexTradePointData.value = normalizeTradePointData(d)
  }
  if (infoRes.status === 'fulfilled') {
    const d = infoRes.value.data?.data
    if (d) {
      indexItem.value = {
        abbr: d.abbr || '',
        symbol: d.symbol || '',
        price: d.price ?? '',
        priceChange: d.priceChange ?? '',
      }
    }
  }
}

onMounted(async () => {
  await nextTick()
  if (props.embedded) {
    item.value = { ...props.stock }
  } else {
    topRef.value?.scrollIntoView({ block: 'start', behavior: 'instant' })
    const cached = sessionStorage.getItem('stockDetail')
    if (cached) {
      try {
        item.value = JSON.parse(cached)
      } catch {
        item.value = {}
      }
    }
  }

  fetchIndexPositionData()

  if (item.value.symbol) {
    fetchStockData(item.value.symbol)
    fetchStockInfo(item.value.symbol)
  } else {
    stockLoading.value = false
  }
})

onBeforeUnmount(() => {
  stockDataRequestId++
  stockInfoRequestId++
  if (zoomTimer) {
    clearTimeout(zoomTimer)
    zoomTimer = null
  }
})

const priceClass = computed(() => {
  const change = currentQuote.value.priceChange
  if (change > 0) return 'up'
  if (change < 0) return 'down'
  return ''
})

const formatSign = (val) => {
  if (val == null) return '--'
  return val > 0 ? `+${val}` : `${val}`
}

const priceChangeClass = (val) => {
  if (val == null) return ''
  return Number(val) > 0 ? 'up' : Number(val) < 0 ? 'down' : ''
}

// 格式化日期：20260708 → 2026-07-08
const formatDate = (str) => {
  if (!str) return '--'
  return String(str).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
}

// 计算持有天数
const calcDays = (start, end) => {
  if (!start) return '--'
  const s = formatDate(start)
  const e = end ? formatDate(end) : formatDate(today())
  const diff = (new Date(e) - new Date(s)) / (1000 * 60 * 60 * 24)
  return Math.max(0, diff)
}
const today = () => {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}${m}${day}`
}

const onRemind = () => {
  // TODO
}

const onBuy = () => {
  // TODO
}

const onSell = () => {
  // TODO
}

const onCancelOrder = () => {
  // TODO
}

const onAddFavorite = () => {
  // TODO
}

// 点击走势图选中某条数据，联动仓位展示
// 使用 zrender 底层点击事件替代 ECharts @click，避免 dataZoom-inside 拦截导致点击丢失
let clickLock = false

const onChartReady = (chart) => {
  chartInstance = chart
  // 同一实例不重复绑定（chartOption 变化时可能重复触发 chart-ready）
  if (lastChartInstance === chart) return
  lastChartInstance = chart

  chart.getZr().on('click', (e) => {
    if (!chartInstance) return
    // 仅处理主图区域（gridIndex: 0）的点击，忽略成交量区域
    const point = [e.offsetX, e.offsetY]
    if (!chartInstance.containPixel({ gridIndex: 0 }, point)) return

    const result = chartInstance.convertFromPixel({ gridIndex: 0 }, point)
    const xIdx = result?.[0]
    if (xIdx == null || xIdx < 0) return

    const idx = Math.round(xIdx)
    const dataItem = klineData.value[idx]
    if (dataItem) {
      selectedDate.value = dataItem.timeKey
      clickLock = true
      clearTimeout(zoomTimer)
      setTimeout(() => { clickLock = false }, 200)
    }
  })
}

const onChartClick = (params) => {
  // 兜底：ECharts series 点击（zrender click 已覆盖大部分场景）
  if (params.componentType === 'series' && params.dataIndex != null) {
    // D/K散点只有部分K线，散点序号不能当作完整K线序号。
    const dataItem = params.seriesType === 'scatter'
      ? klineData.value.find(row => formatKlineTime(row.timeKey) === params.value?.[0])
      : klineData.value[params.dataIndex]
    if (dataItem) {
      selectedDate.value = dataItem.timeKey
      clickLock = true
      clearTimeout(zoomTimer)
      setTimeout(() => { clickLock = false }, 200)
    }
  }
}

// K 线图缩放范围（防抖避免高频更新）
const zoomRange = ref({ start: '', end: '' })
let zoomTimer = null

const onDataZoom = (params) => {
  if (!clickLock) {
    selectedDate.value = null
  }
  clearTimeout(zoomTimer)
  zoomTimer = setTimeout(() => {
    syncStrategyPositions()
  }, 150)
}

// 信号回顾数据
const reviewList = ref([])

// 使用图表实际像素位置，避免均分宽度与 dataZoom 范围取整造成错位。
const strategyPositions = ref([])
const syncStrategyPositions = () => {
  const chart = chartComp.value
  if (!chart || !klineData.value.length) return
  onChartReady(chart)
  const width = chart.getWidth()
  // 分类轴边界可能落在两根柱之间，坐标在网格内仍不代表未被 dataZoom 过滤。
  const range = chart.getOption().dataZoom?.[0]
  const start = Number(range?.startValue ?? 0)
  const end = Number(range?.endValue ?? (klineData.value.length - 1))
  const positions = klineData.value.filter((row, index) => index >= start && index <= end).map(row => ({
    id: row.timeKey,
    x: chart.convertToPixel({ xAxisIndex: 0 }, formatKlineTime(row.timeKey)),
  })).filter(slot => Number.isFinite(slot.x) && slot.x >= width * 0.08 && slot.x <= width * 0.96)
  if (positions.length === strategyPositions.value.length && positions.every((slot, index) => slot.id === strategyPositions.value[index].id && slot.x === strategyPositions.value[index].x)) return
  strategyPositions.value = positions
  zoomRange.value = { start: positions[0]?.id || '', end: positions.at(-1)?.id || '' }
}

// 首次 finished 在图表初始化过程中触发，下一轮更新后公共方法才可用。
const queueStrategySync = async () => {
  await nextTick()
  syncStrategyPositions()
}

const visibleStrategySignals = computed(() => {
  if (!tradePointData.value.length) return []
  let list = tradePointData.value
  if (zoomRange.value.start && zoomRange.value.end) {
    list = list.filter(d => d.timeStamp >= zoomRange.value.start && d.timeStamp <= zoomRange.value.end)
  }
  return list
})

const strategySlots = computed(() => {
  if (!strategyPositions.value.length) return []
  const signalMap = new Map()
  visibleStrategySignals.value.forEach(signal => {
    signalMap.set(String(signal.timeStamp), signal)
  })
  return strategyPositions.value.map(slot => ({
    ...slot,
    signal: signalMap.get(slot.id) || null,
  }))
})

const hasStrategySignals = computed(() => strategySlots.value.some(slot => slot.signal))

// 仓位状态：根据最新 value 组合判断
const getLatestBefore = (data, date) => {
  // 从全量数据中取 timeStamp <= date 的最新一条，数据已按时间升序
  const items = data.filter(d => String(d.timeStamp) <= date)
  return items.length ? items[items.length - 1] : null
}

// 根据单条 value 计算仓位
const calcPosition = (signal) => {
  const value = Number(signal?.value)
  if (value === 1) return 'heavy'   // 红金
  if (value === 3) return 'empty'   // 绿金
  if (value === 2 || value === 4) return 'light' // 红灰 / 绿灰
  return null
}

// 仓位状态（基于 999999 指数数据，用于仓位展示，随 K 线图交互变化）
const indexPositionStatus = computed(() => {
  const tradeData = indexTradePointData.value
  if (!tradeData.length) return null
  const signal = selectedDate.value
    ? getLatestBefore(tradeData, selectedDate.value.slice(0, 8))
    : zoomRange.value.end
      ? getLatestBefore(tradeData, zoomRange.value.end.slice(0, 8))
      : tradeData[tradeData.length - 1]
  return calcPosition(signal)
})
</script>

<style scoped>
.stock-detail {
  min-height: 100vh;
  padding-bottom: 24px;
}

.stock-detail--embedded {
  min-height: 0;
  padding-bottom: 0;
}

.chart-period {
  margin-bottom: 8px;
  color: #815d34;
  font-size: 13px;
  font-weight: 500;
}

.chart-period-tabs {
  display: flex;
  gap: 24px;
  margin-bottom: 12px;
  border-bottom: 1px solid #f1f1f1;
}
.chart-period-tabs button {
  position: relative;
  border: 0;
  padding: 8px 4px 12px;
  background: transparent;
  color: #909399;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}
.chart-period-tabs button.active {
  color: #815d34;
  font-weight: 600;
}
.chart-period-tabs button:focus-visible {
  outline: 2px solid #c69244;
  outline-offset: 2px;
}
.chart-error {
  flex-direction: column;
  gap: 16px;
}
.chart-error button {
  padding: 6px 16px;
  border: 1px solid #e4cfb0;
  border-radius: 16px;
  color: #815d34;
  background: #fffaf1;
  font: inherit;
  cursor: pointer;
}

/* 基础信息卡片 */
.basic-card {
  background: #fff;
  padding: 16px;
}
.quote-time { margin-top: 8px; color: #888; font-size: 12px; }
.basic-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.basic-name-wrap {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: baseline;
  gap: 8px;
}
.basic-abbr {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
}
.basic-symbol {
  flex-shrink: 0;
  white-space: nowrap;
  font-size: 13px;
  color: #999;
}
.basic-remind {
  display: flex;
  flex-shrink: 0;
  white-space: nowrap;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #815D34;
  cursor: pointer;
}
.basic-bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 16px;
}
.basic-price-wrap {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.basic-label {
  font-size: 13px;
  color: #bbb;
  margin-right: 4px;
}
.basic-price {
  font-size: 24px;
  font-weight: 700;
}
.basic-change {
  font-size: 14px;
  font-weight: 500;
}
.basic-fav {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 14px;
  padding: 6px 12px;
  cursor: pointer;
}

/* 走势图区域 */
.chart-section {
  background: #fff;
  margin-top: 1px;
  padding: 16px 16px 4px;
}
.kline-chart {
  width: 100%;
  height: 360px;
}
.kline-chart--compact {
  height: 260px;
}
.chart-placeholder {
  height: 360px;
  background: #f7f7f7;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ccc;
  font-size: 14px;
}

/* 趋势掘金 */
.signal-summary {
  background: #fff;
  margin-top: 1px;
  padding: 6px 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 6px;
  font-size: 13px;
}
.signal-summary-head {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  line-height: 18px;
}
.signal-help-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 24px;
}
.signal-help-content .signal-group {
  gap: 6px;
  min-height: 20px;
}
.signal-help-content .signal-desc {
  line-height: 20px;
}
.signal-help-icon {
  display: block;
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  fill: currentColor;
}
.signal-help-icon--direction {
  color: #e02020;
}
.signal-help-icon--power {
  color: #ffc800;
}
.signal-tag {
  color: #815D34;
  font-weight: 600;
}
.signal-help {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  margin: -7px 0;
  border: 0;
  background: transparent;
  color: #815D34;
  cursor: pointer;
}
.signal-help:focus-visible {
  outline: 2px solid #815D34;
  outline-offset: 2px;
  border-radius: 50%;
}
.signal-item {
  color: #333;
  line-height: 1;
}
.signal-group {
  display: inline-flex;
  flex-shrink: 0;
  white-space: nowrap;
  align-items: center;
  gap: 2px;
}
.signal-up { color: #e02020; }
.signal-down { color: #e6a000; }
.signal-desc { color: #999; font-size: 12px; line-height: 1.5; }
.triangle-red {
  font-size: 16px;
  line-height: 1;
  font-style: normal;
  color: #e02020;
  display: inline-block;
  width: 16px;
  text-align: center;
}
.icon-lightning {
  font-size: 18px;
  line-height: 1;
  font-style: normal;
  font-weight: bold;
  color: #ffc800;
  display: inline-block;
  width: 16px;
  text-align: center;
}

/* 仓位展示 */
.position-desc {
  background: #fff;
  padding: 6px 16px 0;
  font-size: 12px;
  color: #999;
  line-height: 1.6;
}
.position-section {
  background: #fff;
  margin-top: 1px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}
.position-label {
  color: #333;
  font-weight: 500;
  flex-shrink: 0;
}
.position-badge {
  flex: 1;
  text-align: center;
  padding: 6px 0;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
}
.badge-empty {
  background: #e8f5e9;
  color: #1b5e20;
}
.badge-light {
  background: #ffc800;
  color: #e02020;
}
.badge-heavy {
  background: #e02020;
  color: #fff;
}
.badge-inactive {
  background: #e0e0e0;
  color: #999;
}
.position-tip {
  background: #fff;
  padding: 4px 16px 10px;
  font-size: 12px;
  color: #999;
  text-align: center;
}

/* 策略信号列表 */
.strategy-section {
  background: #fff;
  margin-top: 1px;
  padding: 6px 16px 4px;
}
.strategy-head {
  position: absolute;
  left: 4%;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  width: 16px;
  height: 16px;
  justify-content: center;
}
.strategy-grid {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0;
  min-height: 40px;
}
.strategy-lane {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 16px;
}
.strategy-track {
  position: relative;
  width: 100%;
  min-height: 16px;
}
.strategy-cell {
  position: absolute;
  width: 0;
  min-height: 16px;
}
.strategy-cell::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 1px;
  bottom: 1px;
  width: 1px;
  background: rgba(0, 0, 0, 0.04);
}
.strategy-dot {
  position: absolute;
  z-index: 1;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.strategy-grid .dot-direction-up { background: #e02020; }
.strategy-grid .dot-direction-down { background: #0ba360; }
.strategy-grid .dot-power-strong { background: #ffc800; }
.strategy-grid .dot-power-weak { background: #999; }
.strategy-empty {
  text-align: center;
  color: #ccc;
  padding: 24px 0;
  font-size: 13px;
}

/* 指数跟踪卡片 */
.index-track-card {
  background: #fff;
  margin-top: 1px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.index-track-left {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 10px;
}

.index-track-left .basic-abbr {
  font-size: 16px;
}

.index-track-left .basic-symbol,
.index-track-left .basic-label {
  font-size: 11px;
}

.index-track-left .basic-price-wrap {
  flex-wrap: wrap;
  gap: 4px 10px;
}

.index-track-left .basic-price,
.index-track-left .basic-change {
  font-size: 14px;
  white-space: nowrap;
}

.index-track-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 20px;
}

.index-tag {
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.tag-buy {
  color: #ee3f4d;
}

.tag-sell {
  color: #2196f3;
}

.index-cancel {
  font-size: 14px;
  color: #333;
  cursor: pointer;
}

/* 信号回顾 */
.review-section {
  background: #fff;
  margin-top: 12px;
  padding: 16px;
}
.review-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}
.review-table-header {
  display: flex;
  padding: 8px 0;
  font-size: 12px;
  color: #666;
  border-bottom: 1px solid #eee;
}
.review-table-header span {
  flex: 1;
  text-align: center;
}
.review-list {
  padding: 0;
}
.review-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
}
.col-price, .col-hold {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 12px;
}
.sell-price {
  font-size: 14px;
  color: #333;
}
.buy-price {
  font-size: 12px;
  color: #999;
}
.hold-days {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}
.hold-date {
  font-size: 11px;
  color: #999;
  margin-top: 2px;
}
.col-cell {
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #333;
}
.col-total {
  flex: 1;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}
.review-empty {
  text-align: center;
  color: #ccc;
  padding: 40px 0;
  font-size: 13px;
}

.up { color: #ee3f4d; }
.down { color: #0ba360; }

</style>
