import http, { request } from '@/utils/request'

export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

export interface DirectApi {
  id: number
  apiName: string
  method: string
  matchPath: string
  targetUrl: string
  mockEnabled: number
  responseType: string
  mockBody: string
  fileId?: string
  fileName?: string
  contentType?: string
  remark?: string
  createTime?: string
  updateTime?: string
}

export interface DirectQuery {
  apiName?: string
  method?: string
  matchPath?: string
  mockEnabled?: number
  pageNum: number
  pageSize: number
}

export const directApiService = {
  list(params: DirectQuery): Promise<PageResult<DirectApi>> {
    return request.get('/admin/mock/direct-api/list', params)
  },
  create(data: Partial<DirectApi>): Promise<number> {
    return request.post('/admin/mock/direct-api', data)
  },
  update(id: number, data: Partial<DirectApi>): Promise<void> {
    return request.put(`/admin/mock/direct-api/${id}`, data)
  },
  delete(id: number): Promise<void> {
    return request.delete(`/admin/mock/direct-api/${id}`)
  },
  detail(id: number): Promise<DirectApi> {
    return request.get(`/admin/mock/direct-api/${id}`)
  },
  toggleMock(id: number, mockEnabled: number): Promise<void> {
    return request.put(`/admin/mock/direct-api/${id}/mock-status?mockEnabled=${mockEnabled}`)
  },
  uploadFile(file: File): Promise<{ fileId: string; fileName: string; contentType: string }> {
    const formData = new FormData()
    formData.append('file', file)
    return http.post('/admin/mock/direct-api/upload/file', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
  }
}
