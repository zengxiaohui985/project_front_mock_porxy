import http, { request } from '@/utils/request'

export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

export interface WandaApi {
  id: number
  apiCnName: string
  apiName: string
  mockEnabled: number
  responseType: string
  mockBody: string
  fileId?: string
  fileName?: string
  contentType?: string
  remark?: string
  targetUrl?: string
  createTime?: string
  updateTime?: string
}

export interface WandaQuery {
  apiCnName?: string
  apiName?: string
  mockEnabled?: number
  pageNum: number
  pageSize: number
}

export const wandaApiService = {
  list(params: WandaQuery): Promise<PageResult<WandaApi>> {
    return request.get('/admin/mock/wanda-api/list', params)
  },
  create(data: Partial<WandaApi>): Promise<number> {
    return request.post('/admin/mock/wanda-api', data)
  },
  update(id: number, data: Partial<WandaApi>): Promise<void> {
    return request.put(`/admin/mock/wanda-api/${id}`, data)
  },
  delete(id: number): Promise<void> {
    return request.delete(`/admin/mock/wanda-api/${id}`)
  },
  detail(id: number): Promise<WandaApi> {
    return request.get(`/admin/mock/wanda-api/${id}`)
  },
  toggleMock(id: number, mockEnabled: number): Promise<void> {
    return request.put(`/admin/mock/wanda-api/${id}/mock-status?mockEnabled=${mockEnabled}`)
  },
  uploadFile(file: File): Promise<{ fileId: string; fileName: string; contentType: string }> {
    const formData = new FormData()
    formData.append('file', file)
    return http.post('/admin/mock/wanda-api/upload/file', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
  }
}
