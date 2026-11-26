<template>
  <div class="bull-stock-page">
    <van-nav-bar title="牛股榜" left-arrow @click-left="$router.back()" :style="{ '--van-nav-bar-icon-color': '#815D34' }" />

    <div class="strategy-tabs" role="tablist" aria-label="策略周期">
      <button
        v-for="strategy in strategies"
        :key="strategy.value"
        type="button"
        role="tab"
        :aria-selected="activeStrategy === strategy.value"
        :class="['strategy-tab', { 'strategy-tab--active': activeStrategy === strategy.value }]"
        @click="activeStrategy = strategy.value"
      >
        <span>{{ strategy.name }}</span>
        <small>（{{ strategy.period }}）</small>
      </button>
    </div>

    <!-- 列表头部 -->
    <div class="bull-table-header">
      <span class="col-time">{{ activeStrategy === 'minute' ? '信号时间' : '信号日期' }}</span>
      <span class="col-name">股票名称</span>
      <span class="col-price">开仓价</span>
      <span class="col-change">收益率</span>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="bull-loading">
      <van-loading size="24" color="#815D34" />
      <span>加载中...</span>
    </div>

    <!-- 列表 -->
    <div v-else-if="list.length" class="bull-list">
      <div v-for="(item, idx) in list" :key="`${item.id}-${idx}`" class="bull-item" @click="toDetail(item)">
        <span class="col-time"><span>{{ formatDate(item.buyTime) }}</span><small v-if="activeStrategy === 'minute'" class="signal-time">{{ item.signalTime }}</small></span>
        <div class="col-name">
          <span class="stock-name-text">{{ item.name }}</span>
          <span class="stock-code">{{ item.symbol }}</span>
        </div>
        <span class="col-price">{{ item.enterPrice }}</span>
        <span class="col-change" :class="+item.priceChange > 0 ? 'up' : +item.priceChange < 0 ? 'down' : ''">{{ formatTopKProfit(item.priceChange, true) }}</span>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="bull-empty">暂无数据</div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { queryTopKSymbol, queryMinuteTopKSymbol } from '@/api/trend.js'
import { normalizeDailyTopKStock, normalizeMinuteTopKStock, formatTopKProfit } from '@/utils/topKStock.js'

const router = useRouter()
const strategies = [
  { name: '抢先手', period: '小时', value: 'minute' },
  { name: '步步高', period: '日线', value: 'daily' },
]
const activeStrategy = ref('minute')
const list = ref([])
const loading = ref(true)

const formatDate = (str) => {
  if (!str) return '--'
  return String(str).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1/$2/$3')
}

let requestId = 0
const fetchList = async () => {
  const currentRequestId = ++requestId
  loading.value = true
  list.value = []
  try {
    const isMinuteStrategy = activeStrategy.value === 'minute'
    const fetchTopK = isMinuteStrategy ? queryMinuteTopKSymbol : queryTopKSymbol
    const params = {
      pageNum: 1,
      pageSize: 20,
      dataTime: today(),
      top: 20,
    }
    const res = await fetchTopK(params)
    if (currentRequestId !== requestId) return
    const records = res.data?.data || []
    list.value = records.map(isMinuteStrategy ? normalizeMinuteTopKStock : normalizeDailyTopKStock)
  } catch {
    if (currentRequestId !== requestId) return
    list.value = []
  } finally {
    if (currentRequestId === requestId) loading.value = false
  }
}

const today = () => {
  const d = new Date()
  const day = d.getDay()
  if (day === 6) d.setDate(d.getDate() - 1)
  else if (day === 0) d.setDate(d.getDate() - 2)
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}

const toDetail = (item) => {
  if (!item?.symbol) return
  sessionStorage.setItem('stockDetail', JSON.stringify(item))
  router.push({ name: 'StockDetail', params: { symbol: item.symbol }, query: { period: activeStrategy.value === 'minute' ? 'hourly' : 'daily' } })
}

onMounted(() => {
  fetchList()
})

watch(activeStrategy, fetchList)
</script>

<style scoped>
.bull-stock-page {
  height: 100vh;
  height: 100dvh;
  overflow-y: auto;
  background: #f8f8f8;
}

.strategy-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-height: 58px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
}

.strategy-tab {
  position: relative;
  display: flex;
  align-items: baseline;
  justify-content: center;
  min-width: 0;
  padding: 0 8px;
  border: 0;
  background: transparent;
  color: #7c8290;
  font-family: inherit;
  font-size: 16px;
  line-height: 58px;
  cursor: pointer;
}

.strategy-tab small {
  font-size: 12px;
}

.strategy-tab::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 8px;
  width: 28px;
  height: 3px;
  border-radius: 2px;
  background: transparent;
  transform: translateX(-50%);
}

.strategy-tab--active {
  color: #b88845;
  font-weight: 600;
}

.strategy-tab--active::after {
  background: #d4a64f;
}

.strategy-tab:focus-visible {
  outline: 2px solid #d4a64f;
  outline-offset: -4px;
}

.bull-table-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  padding: 12px;
  background: #fff;
  font-size: 12px;
  color: #999;
  border-bottom: 1px solid #f0f0f0;
}

.bull-table-header > span {
  text-align: center;
}

.bull-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 80px 0;
  font-size: 14px;
  color: #999;
}

.bull-list {
  background: #fff;
}

.bull-item {
  display: flex;
  align-items: center;
  padding: 14px 12px;
  border-bottom: 1px solid #f5f5f5;
}

.bull-item:last-child {
  border-bottom: none;
}

.bull-item:active {
  background: #f5f5f5;
}

.col-time {
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #333;
}

.signal-time {
  display: block;
  margin-top: 4px;
  color: #999;
  font-size: 11px;
}

.col-name {
  flex: 1.2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stock-name-text {
  font-size: 14px;
  color: #1a1a1a;
  font-weight: 500;
}

.stock-code {
  font-size: 11px;
  color: #999;
}

.col-price {
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #333;
}

.col-change {
  flex: 1;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
}

.bull-empty {
  text-align: center;
  color: #ccc;
  padding: 80px 0;
  font-size: 14px;
}

.up { color: #ee3f4d; }
.down { color: #0ba360; }
</style>
