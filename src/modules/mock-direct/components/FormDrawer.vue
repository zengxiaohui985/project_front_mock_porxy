<template>
  <a-drawer :open="open" :title="mode === 'add' ? '新增直连接口' : '编辑直连接口'" :width="680" @close="handleClose">
    <a-form ref="formRef" :model="formState" :rules="rules" layout="vertical">
      <a-form-item label="接口名称" name="apiName"><a-input v-model:value="formState.apiName" /></a-form-item>
      <a-form-item label="请求方法" name="method">
        <a-select v-model:value="formState.method">
          <a-select-option value="GET">GET</a-select-option>
          <a-select-option value="POST">POST</a-select-option>
          <a-select-option value="PUT">PUT</a-select-option>
          <a-select-option value="DELETE">DELETE</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="匹配路径" name="matchPath"><a-input v-model:value="formState.matchPath" placeholder="/example/path" /></a-form-item>
      <a-form-item label="真实转发地址" name="targetUrl"><a-input v-model:value="formState.targetUrl" placeholder="https://example.com/api" /></a-form-item>
      <a-form-item label="Mock状态"><a-switch v-model:checked="mockEnabledChecked" checked-children="开启" un-checked-children="关闭" /></a-form-item>
      <a-form-item label="响应类型" name="responseType">
        <a-radio-group v-model:value="formState.responseType">
          <a-radio value="JSON">JSON</a-radio>
          <a-radio value="FILE">文件流</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item v-if="formState.responseType === 'JSON'" label="Mock响应体" name="mockBody"><a-textarea v-model:value="formState.mockBody" :rows="10" class="json-editor" /></a-form-item>
      <a-form-item v-else label="Mock文件" name="fileId">
        <a-upload :show-upload-list="false" :before-upload="handleBeforeUpload">
          <a-button :loading="uploading">上传文件</a-button>
        </a-upload>
        <div v-if="formState.fileName" class="file-name">{{ formState.fileName }}</div>
      </a-form-item>
      <a-form-item label="备注"><a-textarea v-model:value="formState.remark" :rows="3" /></a-form-item>
    </a-form>
    <template #footer><a-space><a-button @click="handleClose">取消</a-button><a-button type="primary" :loading="loading" @click="handleSubmit">保存</a-button></a-space></template>
  </a-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { Rule } from 'ant-design-vue/es/form'
import { message } from 'ant-design-vue'
import { directApiService, type DirectApi } from '../services/api'

const props = defineProps<{ open: boolean; mode: 'add' | 'edit'; record: DirectApi | null }>()
const emit = defineEmits<{ (e: 'update:open', value: boolean): void; (e: 'success'): void }>()
const formRef = ref()
const loading = ref(false)
const uploading = ref(false)
const formState = reactive<Partial<DirectApi>>({
  apiName: '',
  method: 'POST',
  matchPath: '',
  targetUrl: '',
  mockEnabled: 1,
  responseType: 'JSON',
  mockBody: '{"code":"0000","message":"成功","data":{}}',
  fileId: '',
  fileName: '',
  contentType: '',
  remark: ''
})
const mockEnabledChecked = computed({ get: () => formState.mockEnabled === 1, set: (value: boolean) => { formState.mockEnabled = value ? 1 : 0 } })
const rules: Record<string, Rule[]> = {
  apiName: [{ required: true, message: '请输入接口名称', trigger: 'blur' }],
  method: [{ required: true, message: '请选择请求方法', trigger: 'change' }],
  matchPath: [{ required: true, message: '请输入匹配路径', trigger: 'blur' }],
  targetUrl: [{ required: true, message: '请输入真实转发地址', trigger: 'blur' }],
  responseType: [{ required: true, message: '请选择响应类型', trigger: 'change' }]
}
const reset = () => Object.assign(formState, {
  apiName: '',
  method: 'POST',
  matchPath: '',
  targetUrl: '',
  mockEnabled: 1,
  responseType: 'JSON',
  mockBody: '{"code":"0000","message":"成功","data":{}}',
  fileId: '',
  fileName: '',
  contentType: '',
  remark: ''
})
watch(() => props.record, (record) => { record && props.mode === 'edit' ? Object.assign(formState, record) : reset() }, { immediate: true })

const handleBeforeUpload = async (file: File) => {
  uploading.value = true
  try {
    const res = await directApiService.uploadFile(file)
    formState.fileId = res.fileId
    formState.fileName = res.fileName
    formState.contentType = res.contentType
    message.success('上传成功')
  } finally {
    uploading.value = false
  }
  return false
}

const handleSubmit = async () => {
  await formRef.value.validateFields()
  if (formState.responseType === 'JSON' && !formState.mockBody) {
    message.warning('请输入Mock响应体')
    return
  }
  if (formState.responseType === 'FILE' && !formState.fileId) {
    message.warning('请先上传Mock文件')
    return
  }
  loading.value = true
  try {
    if (props.mode === 'add') {
      await directApiService.create(formState)
      message.success('新增成功')
    } else if (props.record) {
      await directApiService.update(props.record.id, formState)
      message.success('保存成功')
    }
    emit('success')
  } finally {
    loading.value = false
  }
}
const handleClose = () => emit('update:open', false)
</script>

<style scoped>
.json-editor { font-family: Consolas, Monaco, monospace; }
.file-name { margin-top: 8px; color: #1677ff; }
</style>
