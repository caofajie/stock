<template>
  <section class="sector-panel" aria-label="板块指数列表" :aria-busy="loading">
    <div v-if="loading" class="sector-state">
      <van-loading size="22" color="#b88845">加载中...</van-loading>
    </div>
    <div v-else-if="failed" class="sector-state">
      <span>板块列表加载失败</span>
      <button type="button" @click="fetchSectors()">重新加载</button>
    </div>
    <div v-else-if="!sectors.length" class="sector-state">暂无板块数据</div>
    <div v-else class="sector-columns">
        <button
          v-for="sector in sectors"
          :key="sector.symbol"
          type="button"
          class="sector-row"
          @click="selectSector(sector)"
        >
          <span class="sector-name" :title="sector.abbr">{{ sector.abbr }}</span>
          <span class="sector-code">{{ sector.symbol }}</span>
        </button>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { getIndexStock } from '@/api/trend.js'

const emit = defineEmits(['select'])
const PAGE_SIZE = 9
const sectors = ref([])
const loading = ref(true)
const failed = ref(false)
let requestId = 0

const fetchSectors = async () => {
  const currentRequestId = ++requestId
  loading.value = true
  failed.value = false
  try {
    const response = await getIndexStock({
      pageNum: 1,
      pageSize: PAGE_SIZE,
      industry: 1,
    })
    if (currentRequestId !== requestId) return
    const data = response.data?.data
    const rows = (data?.list || []).map(sector => ({
      ...sector,
      symbol: String(sector.idCard ?? ''),
      abbr: sector.name || '--',
      isSector: true,
    })).filter(sector => sector.symbol)
    sectors.value = rows.slice(0, PAGE_SIZE)
  } catch {
    if (currentRequestId === requestId) failed.value = true
  } finally {
    if (currentRequestId === requestId) loading.value = false
  }
}

const selectSector = (sector) => {
  if (!loading.value) emit('select', sector)
}

onMounted(() => fetchSectors())
onBeforeUnmount(() => { requestId++ })
</script>

<style scoped>
.sector-panel {
  margin: 12px 12px 8px;
  padding: 0 16px;
  border-radius: 12px;
  background: #fff;
}

.sector-columns {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.sector-row {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 0;
  width: 100%;
  min-height: 58px;
  padding: 9px 6px;
  border: 0;
  border-bottom: 1px solid #f3f4f6;
  background: transparent;
  font: inherit;
  text-align: center;
  cursor: pointer;
}

.sector-row:not(:nth-child(3n)) { border-right: 1px solid #f3f4f6; }
.sector-row:nth-child(3n + 1):nth-last-child(-n + 3),
.sector-row:nth-child(3n + 1):nth-last-child(-n + 3) ~ .sector-row { border-bottom: 0; }
.sector-row:hover, .sector-row:active { background: #fffbf4; }
.sector-name { max-width: 100%; color: #343942; font-size: 13px; font-weight: 500; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sector-code { color: #a0a5ad; font-size: 11px; line-height: 14px; font-variant-numeric: tabular-nums; letter-spacing: 0.3px; }

.sector-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 180px;
  border-radius: 12px;
  background: #fff;
  color: #999;
  font-size: 13px;
}

.sector-state button {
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

button:focus-visible { outline: 2px solid #b88845; outline-offset: 2px; }
</style>
