import axios from 'axios'
import { showLoadingToast, closeToast, showToast } from 'vant'

const request = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || '',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// Loading 计数器，避免并发请求 toast 堆叠
let loadingCount = 0

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 认证信息
    config.headers['Radar-App-Key'] = 'admin'
    config.headers['Radar-Api-Key'] = 'qatx26rmga'

    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = 'Bearer ' + token
    }

    if (loadingCount === 0) {
      showLoadingToast({
        message: '加载中...',
        forbidClick: true,
      })
    }
    loadingCount++

    return config
  },
  (error) => Promise.reject(error),
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    loadingCount--
    if (loadingCount <= 0) {
      loadingCount = 0
      closeToast()
    }

    // HTTP 状态码非 200 时提示
    if (response.status !== 200) {
      showToast(response.statusText || '请求失败')
      return Promise.reject(response)
    }

    const { data } = response

    // 无 code 字段视为直接返回数据，透传
    if (!data || !data.code) {
      return response
    }

    if (data.code === 'A0230') {
      // token 失效，清除登录状态
      localStorage.removeItem('token')
      return Promise.reject(response)
    }

    switch (data.code) {
      case '00000':
        break
      case 'A0111':
        showToast(data.msg)
        break
      default:
        showToast(data.msg)
        return Promise.reject(response)
    }

    return response
  },
  (error) => {
    loadingCount--
    if (loadingCount <= 0) {
      loadingCount = 0
      closeToast()
    }
    showToast(error.message || '请求失败')
    return Promise.reject(error)
  },
)

export default request
