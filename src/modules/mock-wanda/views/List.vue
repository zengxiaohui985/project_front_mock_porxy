<template>
  <div class="space-y-4">
    <div class="card-container shadow-sd">
      <div class="section-title">查询条件</div>
      <a-form layout="inline" :model="queryForm">
        <a-form-item label="接口中文名称"><a-input v-model:value="queryForm.apiCnName" allow-clear /></a-form-item>
        <a-form-item label="万达接口名"><a-input v-model:value="queryForm.apiName" allow-clear /></a-form-item>
        <a-form-item label="Mock状态">
          <a-select v-model:value="queryForm.mockEnabled" allow-clear style="width: 100px">
            <a-select-option :value="1">开启</a-select-option>
            <a-select-option :value="0">关闭</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item><a-space><a-button type="primary" @click="handleQuery">查询</a-button><a-button @click="handleReset">重置</a-button></a-space></a-form-item>
      </a-form>
    </div>
    <a-button type="primary" @click="handleAdd">+ 新增接口</a-button>
    <div class="card-container shadow-sd">
      <div class="section-title">万达中台接口</div>
      <a-table :data-source="tableData" :columns="columns" :pagination="pagination" :loading="loading" @change="handleTableChange">
        <template #bodyCell="{ record, index, column }">
          <template v-if="column.key === 'index'">{{ (pagination.current - 1) * pagination.pageSize + index + 1 }}</template>
          <template v-else-if="column.key === 'responseType'"><a-tag :color="record.responseType === 'FILE' ? 'blue' : 'green'">{{ record.responseType === 'FILE' ? '文件流' : 'JSON' }}</a-tag></template>
          <template v-else-if="column.key === 'mockEnabled'"><a-switch :checked="record.mockEnabled === 1" checked-children="开" un-checked-children="关" @change="(checked) => handleToggle(record, checked)" /></template>
          <template v-else-if="column.key === 'action'"><a-space><a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button><a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button></a-space></template>
        </template>
      </a-table>
    </div>
    <FormDrawer v-model:open="drawerOpen" :mode="drawerMode" :record="currentRecord" @success="handleSuccess" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import { wandaApiService, type WandaApi, type WandaQuery } from '../services/api'
import FormDrawer from '../components/FormDrawer.vue'

const queryForm = reactive<WandaQuery>({ pageNum: 1, pageSize: 10 })
const tableData = ref<WandaApi[]>([])
const loading = ref(false)
const drawerOpen = ref(false)
const drawerMode = ref<'add' | 'edit'>('add')
const currentRecord = ref<WandaApi | null>(null)
const pagination = reactive({ current: 1, pageSize: 10, total: 0, showSizeChanger: true, showTotal: (total: number) => `共 ${total} 条` })
const columns = [
  { title: '序号', key: 'index', width: 70 },
  { title: '接口中文名称', dataIndex: 'apiCnName', key: 'apiCnName' },
  { title: '万达接口名', dataIndex: 'apiName', key: 'apiName' },
  { title: '响应类型', key: 'responseType', width: 100 },
  { title: 'Mock状态', key: 'mockEnabled', width: 100 },
  { title: '备注', dataIndex: 'remark', key: 'remark', ellipsis: true },
  { title: '操作', key: 'action', width: 130 }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await wandaApiService.list({ ...queryForm, pageNum: pagination.current, pageSize: pagination.pageSize })
    tableData.value = res?.records || []
    pagination.total = res?.total || 0
  } finally {
    loading.value = false
  }
}
const handleQuery = () => { pagination.current = 1; fetchData() }
const handleReset = () => { queryForm.apiCnName = ''; queryForm.apiName = ''; queryForm.mockEnabled = undefined; handleQuery() }
const handleTableChange = (page: any) => { pagination.current = page.current; pagination.pageSize = page.pageSize; fetchData() }
const handleAdd = () => { drawerMode.value = 'add'; currentRecord.value = null; drawerOpen.value = true }
const handleEdit = async (record: WandaApi) => { drawerMode.value = 'edit'; currentRecord.value = await wandaApiService.detail(record.id); drawerOpen.value = true }
const handleSuccess = () => { drawerOpen.value = false; fetchData() }
const handleToggle = async (record: WandaApi, checked: boolean) => { await wandaApiService.toggleMock(record.id, checked ? 1 : 0); record.mockEnabled = checked ? 1 : 0; message.success('状态已更新') }
const handleDelete = (record: WandaApi) => Modal.confirm({ title: '确认删除', content: `确定删除「${record.apiCnName}」吗？`, async onOk() { await wandaApiService.delete(record.id); message.success('删除成功'); fetchData() } })
onMounted(fetchData)
</script>
