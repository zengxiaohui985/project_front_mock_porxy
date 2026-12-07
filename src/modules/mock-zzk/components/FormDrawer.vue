<template>
  <a-drawer :open="open" :title="mode === 'add' ? '新增证照模板' : '编辑证照模板'" :width="760" @close="handleClose">
    <a-form ref="formRef" :model="formState" :rules="rules" layout="vertical">
      <a-divider orientation="left">基础信息</a-divider>
      <a-form-item label="证照类型" name="catMainCode">
        <a-select
          v-model:value="formState.catMainCode"
          show-search
          placeholder="请选择证照类型"
          :options="certOptions"
          :filter-option="filterCertOption"
          @change="handleCertChange"
        />
      </a-form-item>
      <a-form-item label="Mock状态"><a-switch v-model:checked="mockEnabledChecked" checked-children="开启" un-checked-children="关闭" /></a-form-item>
      <a-divider orientation="left">证照数据</a-divider>
      <a-form-item label="基础数据JSON" name="baseDataJson"><a-textarea v-model:value="formState.baseDataJson" :rows="7" class="json-editor" /></a-form-item>
      <a-form-item label="照面信息JSON" name="faceInfoJson"><a-textarea v-model:value="formState.faceInfoJson" :rows="5" class="json-editor" /></a-form-item>
      <a-divider orientation="left">文件</a-divider>
      <a-form-item label="证照图片" name="thumbnailFileId"><a-upload :before-upload="beforeUploadImage" :show-upload-list="false"><a-button>上传图片</a-button></a-upload><span class="ml-2">{{ formState.thumbnailFileName || formState.thumbnailFileId }}</span></a-form-item>
      <a-form-item label="派生PDF" name="deriveFileId"><a-upload :before-upload="beforeUploadPdf" :show-upload-list="false"><a-button>上传PDF</a-button></a-upload><span class="ml-2">{{ formState.deriveFileName || formState.deriveFileId }}</span></a-form-item>
      <a-form-item label="备注"><a-textarea v-model:value="formState.remark" :rows="3" /></a-form-item>
    </a-form>
    <template #footer><a-space><a-button @click="handleClose">取消</a-button><a-button type="primary" :loading="loading" @click="handleSubmit">保存</a-button></a-space></template>
  </a-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { Rule } from 'ant-design-vue/es/form'
import { message } from 'ant-design-vue'
import type { SelectProps } from 'ant-design-vue'
import { zzkApiService, type ZzkCertTemplate } from '../services/api'

const props = defineProps<{ open: boolean; mode: 'add' | 'edit'; record: ZzkCertTemplate | null }>()
const emit = defineEmits<{ (e: 'update:open', value: boolean): void; (e: 'success'): void }>()
const formRef = ref()
const loading = ref(false)
const certList = [
  { code: '310100717000200', name: '企业营业执照' },
  { code: '310192390751100', name: '上海市电影放映经营许可证' },
  { code: '310100790000100', name: '出版物经营许可证' },
  { code: '310105109000100', name: '身份证' },
  { code: '310105117000100', name: '居住证' },
  { code: '310105127000101', name: '结婚证' },
  { code: '310105127000102', name: '离婚证' },
  { code: '314910001000500', name: '出生医学证明' },
  { code: '310100628000100', name: '医师证' },
  { code: '310100621000100', name: '护士证' },
  { code: '311006173000400', name: '生育证' },
  { code: '310100208000100', name: '驾驶证' },
  { code: '310100209000100', name: '行驶证' },
  { code: '310105105000100', name: '户口本' },
  { code: '310101221001100', name: '个人户口卡' },
  { code: '310100488000100', name: '不动产权证' },
  { code: '310100643000100', name: '放射诊疗许可证' },
  { code: '310105356000100', name: '上海市公共场所卫生许可证' },
  { code: '310100648000100', name: '放射工作人员证' },
  { code: '310101360000100', name: '残疾人证' },
  { code: '310101297000100', name: '娱乐经营许可证' },
  { code: '310100368017300', name: '道路挖掘夜间施工备案审查意见书' },
  { code: '310105376000400', name: '生育告知书' },
  { code: '312004174000400', name: '生育医学证明' }
]
const certOptions = computed<SelectProps['options']>(() => certList.map((item) => ({ value: item.code, label: `${item.name}（${item.code}）` })))
const formState = reactive<Partial<ZzkCertTemplate>>({ certName: '', catMainCode: '', certUuid: '', deriveUuid: '', baseDataJson: '{"code":"0000","message":"成功","data":{}}', faceInfoJson: '[]', thumbnailFileId: '', thumbnailFileName: '', thumbnailContentType: '', deriveFileId: '', deriveFileName: '', deriveContentType: '', mockEnabled: 1, remark: '' })
const mockEnabledChecked = computed({ get: () => formState.mockEnabled === 1, set: (value: boolean) => { formState.mockEnabled = value ? 1 : 0 } })
const rules: Record<string, Rule[]> = { catMainCode: [{ required: true, message: '请选择证照类型', trigger: 'change' }], baseDataJson: [{ required: true, message: '请输入基础数据JSON', trigger: 'blur' }], faceInfoJson: [{ required: true, message: '请输入照面信息JSON', trigger: 'blur' }], thumbnailFileId: [{ required: true, message: '请上传证照图片', trigger: 'change' }] }
const reset = () => Object.assign(formState, { certName: '', catMainCode: '', certUuid: '', deriveUuid: '', baseDataJson: '{"code":"0000","message":"成功","data":{}}', faceInfoJson: '[]', thumbnailFileId: '', thumbnailFileName: '', thumbnailContentType: '', deriveFileId: '', deriveFileName: '', deriveContentType: '', mockEnabled: 1, remark: '' })
const handleCertChange = (value: string) => { formState.certName = certList.find((item) => item.code === value)?.name || '' }
const filterCertOption = (input: string, option?: { label?: string; value?: string }) => String(option?.label || '').includes(input) || String(option?.value || '').includes(input)
watch(() => props.record, (record) => { record && props.mode === 'edit' ? Object.assign(formState, record) : reset(); if (formState.catMainCode) { handleCertChange(formState.catMainCode) } }, { immediate: true })
const beforeUploadImage = async (file: File) => { const res = await zzkApiService.uploadImage(file); formState.thumbnailFileId = res.fileId; formState.thumbnailFileName = res.fileName; formState.thumbnailContentType = res.contentType; message.success('图片上传成功'); return false }
const beforeUploadPdf = async (file: File) => { const res = await zzkApiService.uploadPdf(file); formState.deriveFileId = res.fileId; formState.deriveFileName = res.fileName; formState.deriveContentType = res.contentType; message.success('PDF上传成功'); return false }
const handleSubmit = async () => { await formRef.value.validateFields(); loading.value = true; try { if (props.mode === 'add') { await zzkApiService.create(formState); message.success('新增成功') } else if (props.record) { await zzkApiService.update(props.record.id, formState); message.success('保存成功') } emit('success') } finally { loading.value = false } }
const handleClose = () => emit('update:open', false)
</script>

<style scoped>.json-editor { font-family: Consolas, Monaco, monospace; }</style>
