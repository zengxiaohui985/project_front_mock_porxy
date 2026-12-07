<template>
  <a-drawer :open="open" :title="mode === 'add' ? '新增万达接口' : '编辑万达接口'" :width="620" @close="handleClose">
    <a-form ref="formRef" :model="formState" :rules="rules" layout="vertical">
      <a-form-item label="接口中文名称" name="apiCnName">
        <a-input v-model:value="formState.apiCnName" placeholder="请输入接口中文名称" />
      </a-form-item>
      <a-form-item label="万达接口名" name="apiName">
        <a-input v-model:value="formState.apiName" placeholder="请输入请求头 apiname 的值" />
      </a-form-item>
      <a-form-item label="Mock状态">
        <a-switch v-model:checked="mockEnabledChecked" checked-children="开启" un-checked-children="关闭" />
      </a-form-item>
      <a-form-item label="响应类型" name="responseType">
        <a-radio-group v-model:value="formState.responseType">
          <a-radio value="JSON">JSON</a-radio>
          <a-radio value="FILE">文件流</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item v-if="formState.responseType === 'JSON'" label="Mock响应体" name="mockBody">
        <a-textarea v-model:value="formState.mockBody" :rows="10" class="json-editor" />
      </a-form-item>
      <a-form-item v-else label="Mock文件" name="fileId">
        <a-upload :show-upload-list="false" :before-upload="handleBeforeUpload">
          <a-button :loading="uploading">上传文件</a-button>
        </a-upload>
        <div v-if="formState.fileName" class="file-name">{{ formState.fileName }}</div>
      </a-form-item>
      <a-form-item label="转发地址">
        <a-input v-model:value="formState.targetUrl" placeholder="留空则使用全局配置" />
      </a-form-item>
      <a-form-item label="备注">
        <a-textarea v-model:value="formState.remark" :rows="3" />
      </a-form-item>
    </a-form>
    <template #footer>
      <a-space>
        <a-button @click="handleClose">取消</a-button>
        <a-button type="primary" :loading="loading" @click="handleSubmit">保存</a-button>
      </a-space>
    </template>
  </a-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { Rule } from 'ant-design-vue/es/form'
import { message } from 'ant-design-vue'
import { wandaApiService, type WandaApi } from '../services/api'

const props = defineProps<{ open: boolean; mode: 'add' | 'edit'; record: WandaApi | null }>()
const emit = defineEmits<{ (e: 'update:open', value: boolean): void; (e: 'success'): void }>()

const formRef = ref()
const loading = ref(false)
const uploading = ref(false)
const formState = reactive<Partial<WandaApi>>({
  apiCnName: '',
  apiName: '',
  mockEnabled: 1,
  responseType: 'JSON',
  mockBody: '{"code":"0000","message":"成功","data":{}}',
  fileId: '',
  fileName: '',
  contentType: '',
  targetUrl: '',
  remark: ''
})

const mockEnabledChecked = computed({
  get: () => formState.mockEnabled === 1,
  set: (value: boolean) => {
    formState.mockEnabled = value ? 1 : 0
  }
})

const rules: Record<string, Rule[]> = {
  apiCnName: [{ required: true, message: '请输入接口中文名称', trigger: 'blur' }],
  apiName: [{ required: true, message: '请输入万达接口名', trigger: 'blur' }],
  responseType: [{ required: true, message: '请选择响应类型', trigger: 'change' }]
}

const reset = () => {
  Object.assign(formState, {
    apiCnName: '',
    apiName: '',
    mockEnabled: 1,
    responseType: 'JSON',
    mockBody: '{"code":"0000","message":"成功","data":{}}',
    fileId: '',
    fileName: '',
    contentType: '',
    targetUrl: '',
    remark: ''
  })
}

watch(
  () => props.record,
  (record) => {
    if (record && props.mode === 'edit') {
      Object.assign(formState, record)
    } else {
      reset()
    }
  },
  { immediate: true }
)

const handleBeforeUpload = async (file: File) => {
  uploading.value = true
  try {
    const res = await wandaApiService.uploadFile(file)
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
      await wandaApiService.create(formState)
      message.success('新增成功')
    } else if (props.record) {
      await wandaApiService.update(props.record.id, formState)
      message.success('保存成功')
    }
    emit('success')
  } finally {
    loading.value = false
  }
}

const handleClose = () => {
  emit('update:open', false)
}
</script>

<style scoped>
.json-editor {
  font-family: Consolas, Monaco, monospace;
}
.file-name {
  margin-top: 8px;
  color: #1677ff;
}
</style>
