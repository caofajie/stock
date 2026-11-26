<template>
  <div class="stock-search" @focusout="onFocusOut">
    <van-search
      :model-value="query"
      :placeholder="placeholder"
      shape="round"
      maxlength="20"
      @update:model-value="onInput"
      @search="onSubmit"
      @focus="onFocus"
      @keydown.esc="focused = false"
    />
    <div v-if="focused && query.trim()" class="stock-search-results" aria-label="搜索结果">
      <button
        v-for="result in results"
        :key="result.symbol"
        type="button"
        class="stock-search-result"
        @pointerdown.prevent
        @click="select(result)"
      >
        <span class="result-code">{{ displayStockSymbol(result.symbol) }}</span>
        <span class="result-name">{{ result.abbr }}</span>
        <span v-if="['000001', '999999'].includes(result.symbol)" class="result-type" :class="{ 'result-type--index': result.symbol === '999999' }">{{ result.symbol === '999999' ? '指数' : '个股' }}</span>
      </button>
      <div v-if="!results.length" class="stock-search-message">{{ loading ? '搜索中…' : failed ? '搜索失败，请重新输入' : '暂无匹配结果' }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount, onDeactivated } from 'vue'
import { stockList } from '@/api/trend.js'
import { buildStockSearchResults, displayStockSymbol } from '@/utils/stockSearch.js'

defineProps({ placeholder: { type: String, default: '请输入股票代码/名称/首字母' } })
const emit = defineEmits(['select'])
const query = ref('')
const results = ref([])
const focused = ref(false)
const loading = ref(false)
const failed = ref(false)
let timer = null
let requestId = 0

const onInput = (value) => {
  focused.value = true
  query.value = value
  clearTimeout(timer)
  const currentRequestId = ++requestId
  const keyword = value.trim()
  results.value = buildStockSearchResults([], keyword)
  failed.value = false
  loading.value = !!keyword
  if (!keyword) return
  timer = setTimeout(async () => {
    try {
      const response = await stockList({ name: keyword })
      if (currentRequestId !== requestId) return
      const records = response.data?.data ?? response.data
      results.value = buildStockSearchResults(Array.isArray(records) ? records : [], keyword)
    } catch {
      if (currentRequestId !== requestId) return
      failed.value = true
    } finally {
      if (currentRequestId === requestId) loading.value = false
    }
  }, 300)
}

const select = (result) => {
  clearTimeout(timer)
  requestId++
  query.value = displayStockSymbol(result.symbol)
  focused.value = false
  results.value = []
  loading.value = false
  emit('select', result)
}

const onSubmit = () => {
  focused.value = true
  // 000001 必须由用户选择个股或指数，不能直接按代码查询。
  if (query.value.trim() === '000001') {
    results.value = buildStockSearchResults(results.value, '000001')
  } else if (results.value.length === 1) {
    select(results.value[0])
  } else if (!results.value.length && !loading.value && query.value.trim()) {
    onInput(query.value)
  }
}

const onFocus = () => {
  focused.value = true
  if (query.value.trim() && !results.value.length && !loading.value) onInput(query.value)
}

const onFocusOut = (event) => {
  if (!event.currentTarget.contains(event.relatedTarget)) focused.value = false
}

const close = () => {
  clearTimeout(timer)
  requestId++
  focused.value = false
  loading.value = false
}
onBeforeUnmount(close)
onDeactivated(close)
</script>

<style scoped>
.stock-search { position: relative; }
.stock-search-results {
  position: absolute;
  top: 100%;
  left: 12px;
  right: 12px;
  z-index: 100;
  max-height: 280px;
  overflow-y: auto;
  border: 1px solid #f0ebe2;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 6px 20px #573b1714;
}
.stock-search-result {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 12px 14px;
  border: 0;
  border-bottom: 1px solid #f5f3ef;
  background: #fff;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.stock-search-result:last-child { border-bottom: 0; }
.stock-search-result:hover, .stock-search-result:focus-visible { background: #fff8eb; }
.result-code { color: #898989; font-size: 12px; font-variant-numeric: tabular-nums; }
.result-name { flex: 1; color: #333; font-size: 14px; }
.result-type { padding: 2px 6px; border-radius: 4px; background: #f4f5f7; color: #7c8290; font-size: 11px; }
.result-type--index { background: #fff3dc; color: #a07839; }
.stock-search-message { padding: 18px; text-align: center; color: #999; font-size: 12px; }
</style>
