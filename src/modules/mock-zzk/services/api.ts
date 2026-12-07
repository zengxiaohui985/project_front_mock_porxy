import instance, { request } from '@/utils/request'

export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

export interface FileUploadVO {
  fileId: string
  fileName: string
  contentType: string
}

export interface ZzkCertTemplate {
  id: number
  certName: string
  catMainCode: string
  certUuid: string
  deriveUuid: string
  baseDataJson: string
  faceInfoJson: string
  thumbnailFileId: string
  thumbnailFileName?: string
  thumbnailContentType?: string
  deriveFileId: string
  deriveFileName?: string
  deriveContentType?: string
  mockEnabled: number
  remark?: string
  createTime?: string
  updateTime?: string
}

export interface ZzkQuery {
  certName?: string
  catMainCode?: string
  mockEnabled?: number
  pageNum: number
  pageSize: number
}

export const zzkApiService = {
  list(params: ZzkQuery): Promise<PageResult<ZzkCertTemplate>> {
    return request.get('/admin/mock/zzk-cert/list', params)
  },
  create(data: Partial<ZzkCertTemplate>): Promise<number> {
    return request.post('/admin/mock/zzk-cert', data)
  },
  update(id: number, data: Partial<ZzkCertTemplate>): Promise<void> {
    return request.put(`/admin/mock/zzk-cert/${id}`, data)
  },
  delete(id: number): Promise<void> {
    return request.delete(`/admin/mock/zzk-cert/${id}`)
  },
  detail(id: number): Promise<ZzkCertTemplate> {
    return request.get(`/admin/mock/zzk-cert/${id}`)
  },
  toggleMock(id: number, mockEnabled: number): Promise<void> {
    return request.put(`/admin/mock/zzk-cert/${id}/mock-status?mockEnabled=${mockEnabled}`)
  },
  uploadImage(file: File): Promise<FileUploadVO> {
    const formData = new FormData()
    formData.append('file', file)
    return instance.post('/admin/mock/zzk-cert/upload/image', formData)
  },
  uploadPdf(file: File): Promise<FileUploadVO> {
    const formData = new FormData()
    formData.append('file', file)
    return instance.post('/admin/mock/zzk-cert/upload/pdf', formData)
  }
}
