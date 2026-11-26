<template>
  <section class="symbol-panel" :aria-label="`${label}列表`" :aria-busy="loading">
    <div v-if="loading" class="symbol-state"><van-loading size="22" color="#b88845">加载中...</van-loading></div>
    <div v-else-if="failed" class="symbol-state">
      <span>{{ label }}列表加载失败</span>
      <button type="button" class="symbol-retry" @click="fetchStocks()">重新加载</button>
    </div>
    <div v-else-if="!stocks.length" class="symbol-state">暂无{{ label }}数据</div>
    <div v-else-if="type === 1" class="symbol-grid">
      <button v-for="stock in stocks" :key="stock.symbol" type="button" class="symbol-row" @click="$emit('select', stock)">
        <span class="symbol-info">
          <span class="symbol-name" :title="stock.abbr">{{ stock.abbr }}</span>
          <span class="symbol-code">{{ stock.symbol }}</span>
        </span>
      </button>
    </div>
    <div v-else class="symbol-columns">
      <div v-for="(column, index) in columns" :key="index" class="symbol-column">
        <button
          v-for="stock in column"
          :key="stock.symbol"
          type="button"
          class="symbol-row"
          @click="$emit('select', stock)"
        >
          <span class="symbol-info">
            <span class="symbol-name">{{ stock.abbr }}</span>
            <span class="symbol-code">{{ stock.symbol }}</span>
          </span>
          <van-icon name="arrow" size="11" class="symbol-arrow" />
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { getStockSymbol } from '@/api/trend.js'

const props = defineProps({
  type: { type: Number, default: 1 },
  label: { type: String, default: '股票' },
})
defineEmits(['select'])
const pageSize = computed(() => props.type === 1 ? 9 : 10)
const stocks = ref([])
const loading = ref(true)
const failed = ref(false)
const columns = computed(() => {
  const middle = Math.ceil(stocks.value.length / 2)
  return [stocks.value.slice(0, middle), stocks.value.slice(middle)]
})
let requestId = 0

const fetchStocks = async () => {
  const currentRequestId = ++requestId
  loading.value = true
  failed.value = false
  try {
    const response = await getStockSymbol({ pageNum: 1, pageSize: pageSize.value, orderBy: '', type: props.type, date: 0 })
    if (currentRequestId !== requestId) return
    const data = response.data?.data
    stocks.value = (data?.list || []).slice(0, pageSize.value).map((stock) => ({
      ...stock,
      symbol: String(stock.idCard ?? ''),
      abbr: stock.chiname || '--',
      name: stock.chiname || '--',
    }))
  } catch {
    if (currentRequestId === requestId) failed.value = true
  } finally {
    if (currentRequestId === requestId) loading.value = false
  }
}

onMounted(() => fetchStocks())
onBeforeUnmount(() => { requestId++ })
</script>

<style scoped>
.symbol-panel {
  margin: 12px 12px 8px;
  padding: 0 16px;
  border-radius: 12px;
  background: #fff;
}

.symbol-columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 2px 0;
}

.symbol-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.symbol-grid .symbol-row {
  justify-content: center;
  min-width: 0;
  min-height: 58px;
  padding: 9px 6px;
  text-align: center;
}
.symbol-grid .symbol-row:not(:nth-child(3n)) { border-right: 1px solid #f3f4f6; }
.symbol-grid .symbol-row:nth-child(3n + 1):nth-last-child(-n + 3),
.symbol-grid .symbol-row:nth-child(3n + 1):nth-last-child(-n + 3) ~ .symbol-row { border-bottom: 0; }
.symbol-grid .symbol-name { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 13px; }
.symbol-grid .symbol-info { max-width: 100%; gap: 4px; }

.symbol-column:first-child { padding-right: 16px; }
.symbol-column:last-child { padding-left: 16px; border-left: 1px solid #f0f1f3; }

.symbol-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  width: 100%;
  min-height: 58px;
  padding: 10px 0;
  border: 0;
  border-bottom: 1px solid #f3f4f6;
  background: transparent;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
}

.symbol-row:last-child { border-bottom: 0; }
.symbol-row:hover, .symbol-row:active { background: #fffbf4; }
.symbol-row:focus-visible, .symbol-retry:focus-visible { outline: 2px solid #b88845; outline-offset: 2px; }
.symbol-info { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.symbol-name { color: #343942; font-size: 14px; font-weight: 500; line-height: 18px; overflow-wrap: anywhere; }
.symbol-code { color: #a0a5ad; font-size: 11px; line-height: 14px; font-variant-numeric: tabular-nums; letter-spacing: 0.3px; }
.symbol-arrow { flex-shrink: 0; color: #c7cbd1; }

.symbol-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 180px;
  color: #999;
  font-size: 13px;
}

.symbol-retry {
  min-height: 30px;
  padding: 5px 12px;
  border: 0;
  border-radius: 6px;
  background: #faf5ed;
  color: #906837;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

</style>
