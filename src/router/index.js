import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '@/views/Home.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  {
    path: '/stock/:symbol',
    name: 'StockDetail',
    component: () => import('@/views/StockDetail.vue'),
  },
  {
    path: '/bull-stock',
    name: 'BullStockList',
    component: () => import('@/views/BullStockList.vue'),
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
