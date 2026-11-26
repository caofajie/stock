<template>
  <section class="constituents" aria-label="成份股" :aria-busy="loading">
    <h2>成份股</h2>
    <div v-if="loading" class="constituent-state"><van-loading size="20" color="#b88845">加载中...</van-loading></div>
    <div v-else-if="failed" class="constituent-state">
      <span>成份股加载失败</span><button type="button" @click="fetchRows(requestedPage)">重新加载</button>
    </div>
    <div v-else-if="!rows.length" class="constituent-state">暂无成份股数据</div>
    <table v-else>
      <thead><tr><th scope="col">股票名称</th><th scope="col">最新价格</th><th scope="col">涨幅</th></tr></thead>
      <tbody>
        <tr v-for="stock in rows" :key="stock.symbol">
          <td><button type="button" class="constituent-stock" @click="$emit('select', stock)"><span>{{ stock.abbr }}</span><small>{{ stock.symbol }}</small></button></td>
          <td>{{ formatPrice(stock.close) }}</td>
          <td :class="changeClass(stock.pctChange)">{{ formatChange(stock.pctChange) }}</td>
        </tr>
      </tbody>
    </table>
    <div v-if="!failed && total > PAGE_SIZE" class="constituent-pagination">
      <button type="button" :disabled="loading || pageNum <= 1" @click="fetchRows(pageNum - 1)">上一页</button>
      <span>{{ pageNum }} / {{ totalPages }}</span>
      <button type="button" :disabled="loading || pageNum >= totalPages" @click="fetchRows(pageNum + 1)">下一页</button>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { getIndexStockDetail } from '@/api/trend.js'

const props = defineProps({ symbol: { type: String, required: true } })
defineEmits(['select'])
const PAGE_SIZE = 10
const rows = ref([])
const total = ref(0)
const pageNum = ref(1)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))
const loading = ref(false)
const failed = ref(false)
let requestedPage = 1
let requestId = 0

const fetchRows = async (page = 1) => {
  const currentRequestId = ++requestId
  requestedPage = page
  loading.value = true
  failed.value = false
  try {
    const response = await getIndexStockDetail({ pageNum: page, pageSize: PAGE_SIZE, symbol: props.symbol })
    if (currentRequestId !== requestId) return
    const data = response.data?.data
    rows.value = (Array.isArray(data?.list) ? data.list : []).map(stock => ({
      ...stock,
      symbol: String(stock.idCard ?? ''),
      abbr: stock.chiname || '--',
    })).filter(stock => stock.symbol)
    total.value = Number(data?.total) || 0
    pageNum.value = page
  } catch {
    if (currentRequestId === requestId) failed.value = true
  } finally {
    if (currentRequestId === requestId) loading.value = false
  }
}

const numberValue = value => {
  if (value == null || String(value).trim() === '') return null
  const number = Number(String(value).replace(/%$/, '').trim())
  return Number.isFinite(number) ? number : null
}
const formatPrice = value => {
  const number = numberValue(value)
  return number == null ? '--' : number.toFixed(2)
}
const formatChange = value => {
  const number = numberValue(value)
  return number == null ? '--' : `${number > 0 ? '+' : ''}${number.toFixed(2)}%`
}
const changeClass = value => {
  const number = numberValue(value)
  return number > 0 ? 'change-up' : number < 0 ? 'change-down' : ''
}

watch(() => props.symbol, () => {
  rows.value = []
  total.value = 0
  pageNum.value = 1
  fetchRows(1)
}, { immediate: true })
onBeforeUnmount(() => { requestId++ })
</script>

<style scoped>
.constituents { margin-top: 12px; padding: 16px; background: #fff; color: #343942; }
h2 { margin: 0 0 12px; font-size: 15px; font-weight: 600; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 14px; text-align: center; font-variant-numeric: tabular-nums; }
th { height: 40px; color: #909399; font-size: 13px; font-weight: 400; }
th:first-child { width: 44%; }
td { padding: 0 4px; height: 62px; border-top: 1px solid #eceef1; }
.constituent-stock { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; width: 100%; min-height: 62px; border: 0; padding: 8px 0; background: transparent; color: inherit; font: inherit; cursor: pointer; overflow-wrap: anywhere; }
.constituent-stock small { color: #a0a5ad; font-size: 11px; }
.change-up { color: #ee3f4d; }
.change-down { color: #0ba360; }
.constituent-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; min-height: 140px; color: #999; font-size: 13px; }
.constituent-pagination { display: flex; align-items: center; justify-content: space-between; min-height: 52px; color: #999; font-size: 12px; }
.constituent-pagination button, .constituent-state button { padding: 6px 12px; border: 0; border-radius: 6px; background: #faf5ed; color: #815d34; font: inherit; cursor: pointer; }
.constituent-pagination button:disabled { color: #bbb; background: #f7f8fa; cursor: default; }
button:focus-visible { outline: 2px solid #b88845; outline-offset: 2px; }
</style>
