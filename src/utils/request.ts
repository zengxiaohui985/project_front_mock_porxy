import axios from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { message } from 'ant-design-vue'

const deriveApiBaseUrl = () => {
  const match = window.location.pathname.match(/^\/([^/]+)/)
  if (match) {
    return '/' + match[1] + '-api'
  }
  return ''
}

const instance = axios.create({
  baseURL: deriveApiBaseUrl(),
  timeout: 15000
})

// 请求拦截器
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = sessionStorage.getItem('token')
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
instance.interceptors.response.use(
  (response: AxiosResponse) => {
    const { data } = response
    // 处理 Response 包装结构
    if (data && typeof data === 'object') {
      if (data.code === 0 || data.code === '0000') {
        return data.data !== undefined ? data.data : data
      } else {
        message.error(data.message || '请求失败')
        return Promise.reject(new Error(data.message || '请求失败'))
      }
    }
    return data
  },
  (error) => {
    const msg = error.response?.data?.message || error.message || '网络异常'
    message.error(msg)
    return Promise.reject(error)
  }
)

// 封装请求方法
export const request = {
  get<T = any>(url: string, params?: any): Promise<T> {
    return instance.get(url, { params })
  },
  post<T = any>(url: string, data?: any): Promise<T> {
    return instance.post(url, data)
  },
  put<T = any>(url: string, data?: any): Promise<T> {
    return instance.put(url, data)
  },
  delete<T = any>(url: string): Promise<T> {
    return instance.delete(url)
  }
}

export default instance