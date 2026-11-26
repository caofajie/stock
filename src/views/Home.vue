<template>
  <div ref="homeRef" :class="['home', { 'home--guide': activeMarket === 'guide' }]">
    <nav class="market-tabs" role="tablist" aria-label="市场分类">
      <button
        v-for="tab in marketTabs"
        :key="tab.value"
        type="button"
        role="tab"
        :aria-selected="activeMarket === tab.value"
        :class="['market-tab', { 'market-tab--active': activeMarket === tab.value }]"
        @click="activeMarket = tab.value"
      >{{ tab.label }}</button>
    </nav>
    <ProductGuide v-if="activeMarket === 'guide'" />
    <div v-else :class="['home-content', { 'home-content--stocks': hasMarketPanel }]">
    <!-- 背景图区域 -->
    <section v-if="!hasMarketPanel" class="top-banner">
      <!-- <div class="banner-overlay">
        <div></div>
        <h2 class="banner-title">趋势掘金</h2>

        <div class="guide-row">
          <span class="guide-text">使用指南</span>
          <img src="@/assets/imgs/book.png" alt="" class="book-icon" />
        </div>
        <p class="banner-desc">识别主力吸筹，精选启动牛股</p>

        <div class="remind-row">
          <span class="remind-text">更新提醒</span>
          <van-switch v-model="remindChecked" size="16px" class="remind-switch" />
        </div>
        <div></div>
      </div> -->
    </section>
    <div class="banner-content">
        <!-- 筹码+复盘合并模块 -->
    <!-- <div class="summary-card">
      <div class="summary-top">
        <span class="info-left">趋势筹码</span>
        <span class="info-right">更新时间：{{ today }}</span>
      </div>
      <div class="summary-bottom">
        <span class="review-label">复盘</span>
        <van-notice-bar :scrollable="false" class="review-msg-bar">
          <van-swipe vertical class="review-swipe" :autoplay="3000" :duration="600" :touchable="false" :show-indicators="false" loop>
            <van-swipe-item v-for="(msg, i) in reviewMessages" :key="i">
              <div class="review-msg-text">{{ msg }}</div>
            </van-swipe-item>
          </van-swipe>
        </van-notice-bar>
      </div>
    </div> -->

    <StockSymbolPanel
      v-if="symbolMarketType"
      :key="activeMarket"
      :type="symbolMarketType"
      :label="marketPanelLabel"
      @select="toDetail"
    />
    <SectorIndexPanel v-if="activeMarket === 'sector'" @select="toDetail" />
    <section v-if="activeMarket === 'shanghai'" class="shanghai-panel" aria-label="上证指数行情">
      <StockDetail embedded :stock="shanghaiIndex" />
    </section>

    <!-- 四个市场页签共用的搜索及榜单区域 -->
    <StockSearch class="home-search" placeholder="上证指数/板块指数/ETF/个股/股票代码或名称" @select="toDetail" />

    <!-- 牛股榜 -->
    <div class="signal-section">
    <div class="stock-list">
      <button type="button" class="stock-list-header" @click="toBullStockList">
        <span class="stock-list-title-wrap">
          <img src="@/assets/imgs/bull_stock.png" alt="" class="stock-list-icon" />
          <span class="stock-list-title">牛股榜</span>
        </span>
        <span class="stock-list-subtitle">近60个交易日牛股榜 <van-icon name="arrow" size="12" /></span>
      </button>
      <div v-if="showBullStockCards" class="stock-list-body">
        <template v-if="bullStockLoading">
          <!-- 骨架屏 -->
          <div class="stock-card stock-card--left">
            <div class="stock-left-top">
              <img src="@/assets/imgs/first.png" alt="" class="stock-rank-icon" />
              <van-skeleton round width="4em" height="16px" />
            </div>
            <van-skeleton round width="5em" height="20px" />
            <span class="stock-subtitle">实际收益</span>
          </div>
          <div class="stock-right">
            <div class="stock-card stock-card--right stock-card--silver">
              <img src="@/assets/imgs/second.png" alt="" class="stock-rank-icon" />
              <div class="stock-right-content">
                <van-skeleton round width="2em" height="14px" />
                <van-skeleton round width="4em" height="14px" />
              </div>
              <span class="stock-subtitle">实际<br>收益</span>
            </div>
            <div class="stock-card stock-card--right stock-card--bronze">
              <img src="@/assets/imgs/third.png" alt="" class="stock-rank-icon" />
              <div class="stock-right-content">
                <van-skeleton round width="2em" height="14px" />
                <van-skeleton round width="4em" height="14px" />
              </div>
              <span class="stock-subtitle">实际<br>收益</span>
            </div>
          </div>
        </template>
        <template v-else>
        <!-- 左侧：第一名 -->
        <div class="stock-card stock-card--left" @click="toDetail(bullStockList[0])">
          <div class="stock-left-top">
            <img src="@/assets/imgs/first.png" alt="" class="stock-rank-icon" />
            <span class="stock-name" :class="{ 'stock-name--empty': !bullStockList[0] }">{{ bullStockList[0]?.name || '暂无数据' }}</span>
          </div>
          <span class="stock-percent" :class="{ 'stock-percent--red': +bullStockList[0]?.priceChange > 0, 'stock-percent--green': +bullStockList[0]?.priceChange < 0 }">{{ formatTopKProfit(bullStockList[0]?.priceChange) }}</span>
          <span class="stock-subtitle">实际收益</span>
        </div>
        <!-- 右侧：第二、三名 -->
        <div class="stock-right">
          <div class="stock-card stock-card--right stock-card--silver" @click="toDetail(bullStockList[1])">
            <img src="@/assets/imgs/second.png" alt="" class="stock-rank-icon" />
            <div class="stock-right-content">
              <span class="stock-name" :class="{ 'stock-name--empty': !bullStockList[1] }">{{ bullStockList[1]?.name || '暂无数据' }}</span>
              <span class="stock-percent" :class="{ 'stock-percent--red': +bullStockList[1]?.priceChange > 0, 'stock-percent--green': +bullStockList[1]?.priceChange < 0 }">{{ formatTopKProfit(bullStockList[1]?.priceChange) }}</span>
            </div>
            <span class="stock-subtitle">实际<br>收益</span>
          </div>
          <div class="stock-card stock-card--right stock-card--bronze" @click="toDetail(bullStockList[2])">
            <img src="@/assets/imgs/third.png" alt="" class="stock-rank-icon" />
            <div class="stock-right-content">
              <span class="stock-name" :class="{ 'stock-name--empty': !bullStockList[2] }">{{ bullStockList[2]?.name || '暂无数据' }}</span>
              <span class="stock-percent" :class="{ 'stock-percent--red': +bullStockList[2]?.priceChange > 0, 'stock-percent--green': +bullStockList[2]?.priceChange < 0 }">{{ formatTopKProfit(bullStockList[2]?.priceChange) }}</span>
            </div>
            <span class="stock-subtitle">实际<br>收益</span>
          </div>
        </div>
        </template>
      </div>
    </div>

    <!-- 信号列表 -->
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
      <van-tabs v-model:active="activeTab" class="signal-tabs" color="#815D34" @click-tab="onTabClick">
        <van-tab title="今日信号">
          <!-- 筛选栏 -->
          <div class="signal-filter">
            <div class="filter-left">
              <span
                v-for="s in signalTypes"
                :key="s"
                :class="['filter-tag', { active: activeSignal === s }]"
                @click="activeSignal = s"
              >{{ s }}</span>
            </div>
            <!-- <div class="filter-date" @click="showDatePicker = true"> -->
            <!-- <div class="filter-date">
              <span>{{ filterDate }}</span>
              <van-icon name="arrow-down" size="12" />
            </div> -->
          </div>
          <!-- 列表头部 -->
          <div class="signal-table-header">
            <span class="col-time">{{ isMinuteStrategy ? '信号时间' : '信号日期' }}</span>
            <span class="col-name">股票名称</span>
            <span class="col-sig">开仓价</span>
            <span class="col-now">收益率</span>
          </div>
          <!-- 列表内容 -->
          <div v-if="signalList.length > 0" class="signal-list">
            <div v-for="item in signalList" :key="item.id" class="signal-item" @click="toDetail(item, isMinuteStrategy ? 'hourly' : 'daily')">
              <span class="col-time">{{ item.lastPriceTime }}</span>
              <div class="col-name">
                <span class="stock-name-text">{{ item.abbr }}</span>
                <span class="stock-code">{{ item.symbol }}</span>
              </div>
              <span class="col-sig">{{ item.priceText }}</span>
              <span class="col-now" :class="{ 'price-up': item.priceChange > 0, 'price-down': item.priceChange < 0 }">{{ item.priceChangeText }}</span>
            </div>
            <div
              v-if="signalHasMore"
              class="signal-load-more"
              @click="onLoadSignalMore"
            >
              <van-loading v-if="signalLoadingMore" size="16" color="#815D34" />
              <span v-else>加载更多</span>
            </div>
            <div v-else class="signal-load-done">已加载全部</div>
          </div>
          <div v-else class="signal-empty">{{ signalEmptyText }}</div>
        </van-tab>
        <van-tab title="往期记录">
          <!-- 筛选栏 -->
          <div class="signal-filter">
            <div class="filter-left">
              <span
                v-for="s in signalTypes"
                :key="s"
                :class="['filter-tag', { active: activeHistorySignal === s }]"
                @click="activeHistorySignal = s"
              >{{ s }}</span>
            </div>
          </div>
          <!-- 月份标题 -->
          <div class="history-month">{{ currentMonth }}</div>
          <!-- 星期表头 -->
          <div class="history-weekdays">
            <span v-for="d in recentDays" :key="d.date" class="weekday-cell">{{ d.weekday }}</span>
          </div>
          <!-- 日期行 -->
          <div class="history-days">
            <div
              v-for="d in recentDays"
              :key="d.date"
              :class="['day-item', { 'day-item--active': d.date === selectedDay }]"
              @click="selectedDay = d.date"
            >
              <span class="day-num">{{ d.day }}</span>
              <!-- <span class="day-data">{{ d.data }}</span> -->
            </div>
          </div>
          <!-- 列表头部 -->
          <div class="signal-table-header">
            <span class="col-time">{{ isMinuteStrategy ? '时间' : '信号时间' }}</span>
            <span class="col-name">股票名称</span>
            <span class="col-sig">{{ isMinuteStrategy ? '开仓价' : '信号价格' }}</span>
            <span class="col-now">{{ isMinuteStrategy ? '收益率' : '实际收益' }}</span>
          </div>
          <!-- 列表内容 -->
          <div v-if="historyList.length > 0" class="signal-list">
            <div v-for="item in historyList" :key="item.id" class="signal-item" @click="toDetail(item, isMinuteStrategy ? 'hourly' : 'daily')">
              <span class="col-time">{{ isMinuteStrategy ? (activeHistorySignal === 'D信号' ? item.openTimeText : item.closeTimeText) : (activeHistorySignal === 'D信号' ? item.buyTime : item.sellTime) }}</span>

              <div class="col-name">
                <span class="stock-name-text">{{ item.name }}</span>
                <span class="stock-code">{{ item.symbol }}</span>
              </div>
              <span class="col-sig">{{ item.enterPrice }}</span>
              <span class="col-now" :class="{ 'price-up': +item.priceChange > 0, 'price-down': +item.priceChange < 0 }">{{ item.priceChange === null ? '--' : `${item.priceChange || '0'} %` }}</span>
            </div>
            <div
              v-if="historyHasMore"
              class="signal-load-more"
              @click="onLoadHistoryMore"
            >
              <van-loading v-if="historyLoadingMore" size="16" color="#815D34" />
              <span v-else>加载更多</span>
            </div>
            <div v-else class="signal-load-done">已加载全部</div>
          </div>
          <div v-else class="signal-empty">暂无往期记录</div>
        </van-tab>
        <van-tab title="我的自选">
          <!-- 列表头部 -->
          <div class="signal-table-header">
            <span class="col-name">股票名称</span>
            <span class="col-sig">信号价格</span>
            <span class="col-now">实际收益</span>
            <span class="col-switch">提醒</span>
          </div>
          <!-- 列表内容 -->
          <div class="signal-list">
            <div v-for="item in myStockList" :key="item.id" class="signal-item">
              <div class="col-name">
                <span class="stock-name-text">{{ item.name }}</span>
                <span class="stock-code">{{ item.code }}</span>
              </div>
              <span class="col-sig">{{ item.signalPrice }}</span>
              <span
                class="col-now"
                :class="{
                  'price-up': item.maxProfit.startsWith('+'),
                  'price-down': item.maxProfit.startsWith('-'),
                }"
              >{{ item.maxProfit }}</span>
              <span class="col-switch">
                <van-switch v-model="item.remind" size="16px" active-color="#815D34" inactive-color="#dcdee0"/>
              </span>
            </div>
          </div>
          <!-- 买入/卖出 -->
          <div class="trade-bar">
            <div class="trade-item trade-buy">
              <span class="trade-label">买入：</span>
              <span class="trade-value">D</span>
              <!-- <span class="trade-count">12</span> -->
            </div>
            <div class="trade-item trade-sell">
              <span class="trade-label">卖出：</span>
              <span class="trade-value">K</span>
              <!-- <span class="trade-count">5</span> -->
            </div>
          </div>
        </van-tab>
      </van-tabs>
    </div>
    </div>

    </div>

    <!-- 日期选择弹出层 -->
    <van-popup v-model:show="showDatePicker" position="bottom" :style="{ height: '40%' }">
      <van-date-picker
        v-model="currentDate"
        title="选择日期"
        :min-date="minDate"
        :max-date="maxDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent, onMounted, onActivated, onDeactivated, watch, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import StockSearch from '@/components/StockSearch.vue'
import StockSymbolPanel from '@/components/StockSymbolPanel.vue'
import SectorIndexPanel from '@/components/SectorIndexPanel.vue'
import ProductGuide from '@/components/ProductGuide.vue'
const StockDetail = defineAsyncComponent(() => import('@/views/StockDetail.vue'))
import { normalizeMinuteHistory } from '@/utils/minuteHistory.js'
import { normalizeDailyHistory } from '@/utils/dailyHistory.js'
import { normalizeMinuteSignalStock, normalizeDailySignalStock } from '@/utils/signalStock.js'
import { normalizeDailyTopKStock, normalizeMinuteTopKStock, formatTopKProfit } from '@/utils/topKStock.js'
import {
  queryTopKSymbol,
  querySuggestSymbol,
  queryBuyStock,
  queryMinuteTopKSymbol,
  querySuggestMinuteSymbol,
  queryMinuteBuyStock,
} from '@/api/trend.js'

const router = useRouter()
const homeRef = ref(null)

const marketTabs = [
  { label: '上证指数', value: 'shanghai' },
  { label: '板块指数', value: 'sector' },
  { label: '股票', value: 'stock' },
  { label: 'ETF', value: 'etf' },
  { label: '说明', value: 'guide' },
]
const activeMarket = ref('shanghai')
const shanghaiIndex = { symbol: '999999', abbr: '上证指数', name: '上证指数' }
const symbolMarketType = computed(() => ({ stock: 1, etf: 2 })[activeMarket.value])
const hasMarketPanel = computed(() => !!symbolMarketType.value || ['sector', 'shanghai'].includes(activeMarket.value))
const marketPanelLabel = computed(() => ({ stock: '股票', etf: 'ETF' })[activeMarket.value])

const remindChecked = ref(true)

/* 信号列表 */
const strategies = [
  { name: '抢先手', period: '小时', value: 'minute' },
  { name: '步步高', period: '日线', value: 'daily' },
]
const activeStrategy = ref('minute')
const isMinuteStrategy = computed(() => activeStrategy.value === 'minute')
const signalEmptyText = computed(() => (
  isMinuteStrategy.value ? '交易时段内暂无小时信号' : '交易日下午16：30出当日信号'
))
const activeTab = ref(0)
const bullStockList = ref([])
const bullStockLoading = ref(true)
const showBullStockCards = false

let bullStockRequestId = 0
const fetchBullStockList = async () => {
  const requestId = ++bullStockRequestId
  bullStockLoading.value = true
  try {
    const fetchTopK = isMinuteStrategy.value ? queryMinuteTopKSymbol : queryTopKSymbol
    const res = await fetchTopK({
      pageNum: 1,
      pageSize: 5,
      dataTime: currentDate.value.join(''),
      top: 3,
    })
    if (requestId !== bullStockRequestId) return
    const records = res.data?.data || []
    bullStockList.value = records.map(isMinuteStrategy.value ? normalizeMinuteTopKStock : normalizeDailyTopKStock)
  } catch {
    if (requestId !== bullStockRequestId) return
    bullStockList.value = []
  } finally {
    if (requestId === bullStockRequestId) bullStockLoading.value = false
  }
}

const signalDataTime = computed(() => {
  const d = new Date()
  const day = d.getDay()
  // 周六(6) / 周日(0) → 取本周五
  if (day === 6) {
    d.setDate(d.getDate() - 1)
  } else if (day === 0) {
    d.setDate(d.getDate() - 2)
  }
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
})

let signalRequestId = 0
const fetchSignalList = async (isLoadMore = false) => {
  // 分页防重复
  if (isLoadMore && (signalLoadingMore.value || !signalHasMore.value)) return

  const requestId = ++signalRequestId
  if (isLoadMore) signalLoadingMore.value = true

  const pageNum = isLoadMore ? signalPageNum.value : 1
  try {
    const fetchSignals = isMinuteStrategy.value ? querySuggestMinuteSymbol : querySuggestSymbol
    const res = await fetchSignals({
      pageNum,
      pageSize: PAGE_SIZE,
      dataTime: signalDataTime.value,
      buySell: activeSignal.value === 'D信号' ? 0 : 1,
    })
    if (requestId !== signalRequestId) return
    const list = (res.data?.data?.list || []).map(item => (
      isMinuteStrategy.value ? normalizeMinuteSignalStock(item, activeSignal.value === 'K信号') : normalizeDailySignalStock(item, activeSignal.value === 'K信号')
    ))
    const total = res.data?.data?.total ?? 0
    if (isLoadMore) {
      signalList.value = [...signalList.value, ...list]
      signalPageNum.value++
    } else {
      signalList.value = list
      signalPageNum.value = 2
    }
    // 已加载数 >= total 说明没有更多数据
    if (total > 0) {
      signalHasMore.value = signalList.value.length < total
    } else if (list.length < PAGE_SIZE) {
      signalHasMore.value = false
    }
  } catch {
    if (requestId !== signalRequestId) return
    if (!isLoadMore) signalList.value = []
  } finally {
    if (requestId === signalRequestId && isLoadMore) signalLoadingMore.value = false
  }
}

let historyRequestId = 0
const fetchHistoryList = async (isLoadMore = false) => {
  // 分页防重复
  if (isLoadMore && (historyLoadingMore.value || !historyHasMore.value)) return

  const requestId = ++historyRequestId
  if (isLoadMore) historyLoadingMore.value = true

  const pageNum = isLoadMore ? historyPageNum.value : 1
  try {
    const fetchHistory = isMinuteStrategy.value ? queryMinuteBuyStock : queryBuyStock
    const res = await fetchHistory({
      pageNum,
      pageSize: HISTORY_PAGE_SIZE,
      timestamp: selectedDay.value ? Number(selectedDay.value.replace(/-/g, '')) : 0,
      // 所有周期、今日信号及往期记录统一：D信号=0，K信号=1。
      buySell: activeHistorySignal.value === 'D信号' ? 0 : 1,
    })
    if (requestId !== historyRequestId) return
    const records = res.data?.data?.list || []
    const list = records.map(isMinuteStrategy.value ? normalizeMinuteHistory : normalizeDailyHistory)
    const total = res.data?.data?.total ?? 0
    if (isLoadMore) {
      historyList.value = [...historyList.value, ...list]
      historyPageNum.value++
    } else {
      historyList.value = list
      historyPageNum.value = 2
    }
    // 已加载数 >= total 说明没有更多数据
    if (total > 0) {
      historyHasMore.value = historyList.value.length < total
    } else if (list.length < HISTORY_PAGE_SIZE) {
      historyHasMore.value = false
    }
  } catch {
    if (requestId !== historyRequestId) return
    if (!isLoadMore) historyList.value = []
  } finally {
    if (requestId === historyRequestId && isLoadMore) historyLoadingMore.value = false
  }
}

const onLoadSignalMore = () => {
  if (signalLoadingMore.value || !signalHasMore.value) return
  fetchSignalList(true)
}

const onLoadHistoryMore = () => {
  if (historyLoadingMore.value || !historyHasMore.value) return
  fetchHistoryList(true)
}

// 切换信号类型或 tab 时重置分页
const resetSignalPagination = () => {
  signalPageNum.value = 1
  signalHasMore.value = true
  signalLoadingMore.value = false
}

const resetHistoryPagination = () => {
  historyPageNum.value = 1
  historyHasMore.value = true
  historyLoadingMore.value = false
}

const onTabClick = ({ name }) => {
  activeTab.value = name
  if (name === 1) {
    resetHistoryPagination()
    fetchHistoryList()
  }
  if (name === 0) {
    resetSignalPagination()
    if (activeSignal.value !== 'D信号') {
      activeSignal.value = 'D信号' // 触发 watcher → fetchSignalList
    } else {
      fetchSignalList()
    }
  }
}
const activeSignal = ref('D信号')
const activeHistorySignal = ref('D信号')
const signalTypes = ['D信号', 'K信号']
const reviewMessages = ref([
  '近10日【累计涨幅最大收益】32.64%',
  '近10日【恒生电子】涨幅达18.50%',
  '近10日【贵州茅台】涨幅达12.30%',
])
const showDatePicker = ref(false)

const minDate = new Date(2024, 0, 1)
const maxDate = new Date()
const currentDate = ref([String(new Date().getFullYear()), String(new Date().getMonth() + 1).padStart(2, '0'), String(new Date().getDate()).padStart(2, '0')])

const filterDate = computed(() => currentDate.value.join('/'))

const onDateConfirm = ({ selectedValues }) => {
  currentDate.value = selectedValues
  showDatePicker.value = false
}

const signalList = ref([])
const signalPageNum = ref(1)
const signalHasMore = ref(true)
const signalLoadingMore = ref(false)
const historyPageNum = ref(1)
const historyHasMore = ref(true)
const historyLoadingMore = ref(false)
const PAGE_SIZE = 5
const HISTORY_PAGE_SIZE = 10

const today = computed(() => {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}/${m}/${day}`
})

const mockData = ['5/6', '3/8', '9/10', '3/7', '1/2', '4/5']

const historyList = ref([
  // { id: 1, time: '14:55', name: '天龙股份', code: 'SH603266', signalPrice: '17.49', maxProfit: '+3.21%' },
  // { id: 2, time: '13:20', name: '中科曙光', code: 'SZ603019', signalPrice: '24.50', maxProfit: '+5.60%' },
  // { id: 3, time: '10:15', name: '宁德时代', code: 'SZ300750', signalPrice: '186.30', maxProfit: '-1.18%' },
  // { id: 4, time: '09:40', name: '比亚迪', code: 'SZ002594', signalPrice: '242.00', maxProfit: '+2.35%' },
  // { id: 5, time: '14:10', name: '贵州茅台', code: 'SH600519', signalPrice: '1680.00', maxProfit: '-0.85%' },
  // { id: 6, time: '11:30', name: '隆基绿能', code: 'SH601012', signalPrice: '22.36', maxProfit: '+4.12%' },
  // { id: 7, time: '09:55', name: '药明康德', code: 'SH603259', signalPrice: '56.80', maxProfit: '+6.78%' },
  // { id: 8, time: '14:25', name: '中芯国际', code: 'SH688981', signalPrice: '48.20', maxProfit: '-2.30%' },
])

const myStockList = ref([
  { id: 1, name: '天龙股份', code: 'SH603266', signalPrice: '17.49', maxProfit: '+3.21%', remind: true },
  { id: 2, name: '宁德时代', code: 'SZ300750', signalPrice: '186.30', maxProfit: '+1.18%', remind: true },
  { id: 3, name: '贵州茅台', code: 'SH600519', signalPrice: '1680.00', maxProfit: '-0.85%', remind: false },
  { id: 4, name: '隆基绿能', code: 'SH601012', signalPrice: '22.36', maxProfit: '+4.12%', remind: true },
  { id: 5, name: '药明康德', code: 'SH603259', signalPrice: '56.80', maxProfit: '+6.78%', remind: false },
  { id: 6, name: '比亚迪', code: 'SZ002594', signalPrice: '242.00', maxProfit: '-2.35%', remind: true },
])

const selectedDay = ref('')

const recentDays = computed(() => {
  const days = []
  const now = new Date()
  let offset = 1
  // 往回找最近6个交易日（跳过周六日，不包含当天）
  while (days.length < 6) {
    const d = new Date(now)
    d.setDate(d.getDate() - offset)
    const dow = d.getDay()
    offset++
    // 跳过周六(6)和周日(0)
    if (dow === 0 || dow === 6) continue
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const weekdayMap = ['日', '一', '二', '三', '四', '五', '六']
    days.unshift({
      date: dateStr,
      day: String(d.getDate()).padStart(2, '0'),
      weekday: weekdayMap[d.getDay()],
      data: mockData[days.length] || '--',
    })
  }
  return days
})

// 默认选中最近一个交易日
watchEffect(() => {
  if (!selectedDay.value && recentDays.value.length) {
    selectedDay.value = recentDays.value[recentDays.value.length - 1].date
  }
})

const currentMonth = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}年${d.getMonth() + 1}月`
})


const toDetail = (item, period) => {
  if (!item?.symbol) return
  sessionStorage.setItem('stockDetail', JSON.stringify(item))
  router.push({ name: 'StockDetail', params: { symbol: item.symbol }, query: ['hourly', 'daily'].includes(period) ? { period } : {} })
}

const toBullStockList = () => {
  router.push({ name: 'BullStockList' })
}

onMounted(() => {
  if (showBullStockCards) fetchBullStockList()
  fetchSignalList()
})

let savedScrollTop = 0
watch(activeMarket, () => {
  savedScrollTop = 0
  homeRef.value?.scrollIntoView({ block: 'start', behavior: 'instant' })
}, { flush: 'post' })

onDeactivated(() => {
  savedScrollTop = document.scrollingElement?.scrollTop ?? window.scrollY
})
onActivated(() => {
  if (savedScrollTop > 0) {
    document.scrollingElement?.scrollTo(0, savedScrollTop)
  }
})

watch(activeSignal, () => {
  resetSignalPagination()
  fetchSignalList()
})

watch(activeStrategy, () => {
  // Invalidate in-flight requests before clearing data from the previous strategy.
  signalRequestId++
  historyRequestId++
  signalList.value = []
  historyList.value = []
  resetSignalPagination()
  resetHistoryPagination()
  if (showBullStockCards) fetchBullStockList()

  if (activeTab.value === 0) {
    fetchSignalList()
  } else if (activeTab.value === 1) {
    fetchHistoryList()
  }
})

watch(activeHistorySignal, () => {
  if (activeTab.value === 1) {
    resetHistoryPagination()
    fetchHistoryList()
  }
})

watch(selectedDay, () => {
  if (activeTab.value === 1) {
    resetHistoryPagination()
    fetchHistoryList()
  }
})
</script>

<style scoped>
.home {
  min-height: 100vh;
}

.home-content {
  position: relative;
  min-height: 100vh;
}

.market-tabs {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  min-height: 48px;
  background: #fff;
  border-bottom: 1px solid #eceef2;
}

.market-tab {
  position: relative;
  min-width: 0;
  padding: 14px 4px;
  border: 0;
  background: transparent;
  color: #333;
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
}

.market-tab--active {
  color: #815d34;
  font-weight: 600;
}

.market-tab--active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 32px;
  height: 2px;
  border-radius: 1px;
  background: #b88845;
  transform: translateX(-50%);
}

.market-tab:focus-visible {
  outline: 2px solid #b88845;
  outline-offset: -4px;
}

.home--guide .market-tabs {
  position: sticky;
  top: 0;
  z-index: 20;
}

.home-search {
  --van-search-background: transparent;
}

.title {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a1a;
  line-height: 1.4;
}

/* 背景图区域 */
.top-banner {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  aspect-ratio: 750 / 632;
  background: url('@/assets/imgs/topImg.jpg') no-repeat center / cover;
}

.banner-content {
  width: 100%;
  position: relative;
  padding-top: 20vh;
}

.home-content--stocks .banner-content {
  padding-top: 0;
}

.shanghai-panel {
  margin: 12px 12px 8px;
  overflow: hidden;
  border-radius: 12px;
  background: #fff;
}

.banner-overlay {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: end;
  gap: 4px 0;
}

/* ===== 共享子元素 ===== */
.guide-row {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #f5f5f5;
  padding: 4px 10px;
  border-radius: 20px;
  width: fit-content;
}

.book-icon {
  width: 14px;
  height: 14px;
}

.guide-text {
  font-size: 12px;
  color: #333;
}

.remind-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.remind-text {
  font-size: 12px;
  color: #fff;
}

.remind-switch {
  --van-switch-on-background: #222121;
  --van-switch-background: #ccc;
}

.banner-title {
  font-size: 22px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 2px;
  text-align: right;
  line-height: 1.4;
}

.banner-desc {
  font-size: 12px;
  color: #333;
  text-align: right;
  line-height: 1.5;
  letter-spacing: 2px;
  background: linear-gradient(to right, #f5f5f5, transparent);
  padding: 2px 6px;
  border-radius: 20px 0 0 20px;
}

/* 筹码+复盘合并模块 */
.summary-card {
  width: 94.5%;
  height: 100px;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  overflow: hidden;
}

.summary-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px 6px;
}

.info-left {
  font-size: 14px;
  font-weight: 500;
  color: #000;
}

.info-right {
  font-size: 12px;
  font-weight: 400;
  color: #4B2704;
  text-align: right;
  display: flex;
  align-items: center;
  gap: 4px;
}

.info-right::before {
  content: '';
  width: 5px;
  height: 5px;
  background: #EF9C33;
  flex-shrink: 0;
}

.summary-bottom {
  width: 95%;
  height: 40px;
  background: #FFFFFF;
  border-radius: 8px;
  margin: 0 auto;
  margin-top: 12px;
  border: 1px solid rgba(129, 93, 52, 0.05);
  display: flex;
  align-items: center;
  padding: 6px 12px 12px;
}

.review-label {
  width: 52px;
  height: 24px;
  background: #FFD400;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  font-size: 14px;
  color: #000;
  margin-right: 12px;
  white-space: nowrap;
  padding: 2px 12px;
}

.review-msg-bar {
  flex: 1;
  min-width: 0;
  --van-notice-bar-height: 24px;
  --van-notice-bar-background: transparent;
  overflow: hidden;
}
.review-swipe {
  height: 24px;
}
.review-swipe :deep(.van-swipe__track) {
  transition-timing-function: ease-in-out;
}
.review-msg-text {
  font-size: 13px;
  color: #333;
  line-height: 24px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
/* 牛股榜 */
.stock-list {
  margin: 0;
  background: #fff;
  overflow: hidden;
}

.stock-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  min-height: 46px;
  padding: 12px;
  border: 0;
  border-bottom: 1px solid #f3eee5;
  font: inherit;
  cursor: pointer;
  background: linear-gradient(90deg, #FEF7E9 0%, #FFFFFF 100%);
  border-radius: 12px 12px 0 0;
}
.stock-list-header:focus-visible { outline: 2px solid #b88845; outline-offset: -2px; }

.stock-list-title-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}

.stock-list-icon {
  width: 20px;
  height: 20px;
}

.stock-list-title {
  font-size: 14px;
  font-weight: bold;
  color: #815D34;
  text-align: left;
  font-style: normal;
  text-transform: none;
}

.stock-list-subtitle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: PingFang SC, PingFang SC;
  font-weight: 400;
  font-size: 12px;
  color: #000000;
  text-align: right;
  font-style: normal;
  text-transform: none;
  cursor: pointer;
}

.stock-list-body {
  display: flex;
  padding: 8px 12px 12px;
  gap: 10px;
}

/* 右侧容器 */
.stock-right {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

/* 股票卡片 */
.stock-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: #f8f8f8;
  border-radius: 8px;
  padding: 12px 8px;
  text-align: center;
}

.stock-card--left {
  flex: 1;
  align-items: stretch;
  justify-content: space-between;
  background: linear-gradient(180deg, #FFF197 0%, #FFFFFF 100%);
  padding: 0;
}

.stock-left-top {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px 0;
}

.stock-card--right {
  flex: 1;
  flex-direction: row;
  align-items: stretch;
  gap: 0;
  padding: 0;
  overflow: hidden;
}

.stock-rank-icon {
  width: 25px;
  height: 25px;
}

.stock-card--left .stock-rank-icon {
  width: 40px;
  height: 40px;
}

.stock-card--right > .stock-rank-icon {
  align-self: center;
  margin-left: 8px;
}

.stock-card--silver {
  background: linear-gradient(90deg, #E1EDFA 0%, #FFFFFF 100%);
}

.stock-card--bronze {
  background: linear-gradient(90deg, #FFE7C5 0%, #FFFFFF 100%);
}

.stock-right-content {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  flex: 1;
  padding: 6px 8px;
}

.stock-right-content > .stock-name {
  font-size: 12px;
  width: 2em;
  word-break: break-all;
  line-height: 1.3;
}

.stock-right-content > .stock-percent {
  flex-shrink: 0;
}

/* 股票名称 */
.stock-name {
  font-size: 14px;
  font-weight: 600;
  color: #686767;
}

.stock-card--left .stock-name {
  font-size: 16px;
}

.stock-name--empty {
  color: #a3a3a3;
  font-weight: 400;
}

/* 百分比 */
.stock-percent {
  font-size: 18px;
  font-weight: 700;
  text-align: center;
}

.stock-percent--red {
  color: #e74c3c;
}

.stock-percent--green {
  color: #27ae60;
}

/* 底部文字 */
.stock-subtitle {
  font-size: 12px;
  color: #999;
  text-align: center;
  padding: 4px 0;
}

.stock-card--left .stock-subtitle {
  /* background: #fef3c7; */
  color: #815D34;
  border-radius: 0 0 8px 8px;
}

.stock-card--right .stock-subtitle {
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8px;
  height: auto;
  font-weight: 400;
}

.stock-card--silver .stock-subtitle {
  /* background: #eff6ff; */
  color: #829DC7;
  font-weight: 400;
  font-size: 10px;
}

.stock-card--bronze .stock-subtitle {
  /* background: #fdf2e4; */
  color: #815D34;
  font-weight: 400;
  font-size: 10px;
}

/* 信号列表 */
.signal-section {
  margin: 12px;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
}

.signal-section :deep(.van-tab--active) {
  color: #815D34 !important;
}

.strategy-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-height: 54px;
  border-bottom: 1px solid #f2f2f2;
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
  line-height: 54px;
  cursor: pointer;
}

.strategy-tab small {
  font-size: 12px;
}

.strategy-tab::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 7px;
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

.signal-tabs {
  --van-primary-color: #815D34;
}

/* 筛选栏 */
.signal-filter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
}

.filter-left {
  display: flex;
  gap: 8px;
}

.filter-tag {
  font-family: PingFang SC, PingFang SC;
  font-weight: 400;
  font-size: 14px;
  color: #6F7A97;
  padding: 4px 12px;
  border-radius: 100px;
  background: #F5F5F5;
}

.filter-tag.active {
  color: #815D34;
  background: #FFF5DE;
}

.filter-date {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #333;
}

/* 列表表头 */
.signal-table-header {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background: #f8f8f8;
  font-size: 12px;
  color: #999;
}

/* 列表项 */
.signal-list {
  padding: 0;
}

.signal-empty {
  padding: 48px 0;
  text-align: center;
  font-size: 14px;
  color: #999;
}

.signal-load-more,
.signal-load-done {
  padding: 16px 0;
  text-align: center;
  font-size: 13px;
  color: #815D34;
}
.signal-load-done {
  color: #ccc;
}

.signal-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.signal-item:last-child {
  border-bottom: none;
}

/* 列宽 */
.col-time {
  flex: 1;
  font-size: 13px;
  color: #333;
  text-align: center;
}

.signal-table-header .col-time {
  color: #999;
}

.col-name {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stock-name-text {
  font-size: 13px;
  color: #1a1a1a;
  font-weight: 500;
}

.stock-code {
  font-size: 11px;
  color: #999;
}

.col-sig,
.col-now {
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #333;
}

.signal-table-header .col-sig,
.signal-table-header .col-now {
  color: #999;
}

.col-switch {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 12px;
  color: #999;
}

.signal-table-header .col-switch {
  color: #999;
}

/* 涨跌颜色 */
.price-up {
  color: #e74c3c;
}

.price-down {
  color: #22c55e;
}

/* 往期记录 */
.history-month {
  padding: 12px 12px 8px;
  font-size: 16px;
  font-weight: 700;
  color: #1a1a1a;
  text-align: center;
}

/* 星期表头 */
.history-weekdays {
  display: flex;
  padding: 0 12px;
  gap: 8px;
}

.weekday-cell {
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #999;
  padding: 6px 0;
}

/* 日期行 */
.history-days {
  display: flex;
  padding: 0 12px 12px;
  gap: 8px;
}

.day-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 4px;
  border-radius: 6px;
  background: #f5f5f5;
  cursor: pointer;
}

.day-item--active {
  background: #FFF6BB;
  border-radius: 8px;
  border: 1px solid #815D34;
}

.day-item--active .day-num,
.day-item--active .day-data {
  color: #815D34;
}

.day-num {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
}

.day-data {
  font-size: 11px;
  color: #666;
}

/* 买入/卖出栏 */
.trade-bar {
  display: flex;
  border-top: 1px solid #f0f0f0;
}

.trade-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 12px;
  font-size: 14px;
}

.trade-buy {
  color: #e74c3c;
  border-right: 1px solid #f0f0f0;
}

.trade-sell {
  color: #22c55e;
}

.trade-label {
  font-size: 13px;
}

.trade-value {
  font-weight: 700;
  font-size: 16px;
}

.trade-count {
  font-size: 12px;
  color: #999;
  margin-left: 2px;
}

/* 占位 */
.tab-placeholder {
  padding: 40px;
  text-align: center;
  color: #999;
  font-size: 14px;
}
</style>
