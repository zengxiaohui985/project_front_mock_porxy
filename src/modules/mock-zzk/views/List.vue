<template>
  <div class="space-y-4">
    <div class="card-container shadow-sd"><div class="section-title">查询条件</div><a-form layout="inline" :model="queryForm"><a-form-item label="证照类型"><a-select v-model:value="queryForm.catMainCode" show-search allow-clear placeholder="请选择证照类型" style="width: 300px" :options="certOptions" :filter-option="filterCertOption" /></a-form-item><a-form-item label="Mock状态"><a-select v-model:value="queryForm.mockEnabled" allow-clear style="width: 100px"><a-select-option :value="1">开启</a-select-option><a-select-option :value="0">关闭</a-select-option></a-select></a-form-item><a-form-item><a-space><a-button type="primary" @click="handleQuery">查询</a-button><a-button @click="handleReset">重置</a-button></a-space></a-form-item></a-form></div>
    <a-button type="primary" @click="handleAdd">+ 新增模板</a-button>
    <div class="card-container shadow-sd"><div class="section-title">证照库模板</div><a-table :data-source="tableData" :columns="columns" :pagination="pagination" :loading="loading" @change="handleTableChange"><template #bodyCell="{ record, index, column }"><template v-if="column.key === 'index'">{{ (pagination.current - 1) * pagination.pageSize + index + 1 }}</template><template v-else-if="column.key === 'mockEnabled'"><a-switch :checked="record.mockEnabled === 1" checked-children="开" un-checked-children="关" @change="(checked) => handleToggle(record, checked)" /></template><template v-else-if="column.key === 'action'"><a-space><a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button><a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button></a-space></template></template></a-table></div>
    <FormDrawer v-model:open="drawerOpen" :mode="drawerMode" :record="currentRecord" @success="handleSuccess" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import type { SelectProps } from 'ant-design-vue'
import { zzkApiService, type ZzkCertTemplate, type ZzkQuery } from '../services/api'
import FormDrawer from '../components/FormDrawer.vue'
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
const filterCertOption = (input: string, option?: { label?: string; value?: string }) => String(option?.label || '').includes(input) || String(option?.value || '').includes(input)
const queryForm = reactive<ZzkQuery>({ pageNum: 1, pageSize: 10 })
const tableData = ref<ZzkCertTemplate[]>([])
const loading = ref(false)
const drawerOpen = ref(false)
const drawerMode = ref<'add' | 'edit'>('add')
const currentRecord = ref<ZzkCertTemplate | null>(null)
const pagination = reactive({ current: 1, pageSize: 10, total: 0, showSizeChanger: true, showTotal: (total: number) => `共 ${total} 条` })
const columns = [{ title: '序号', key: 'index', width: 70 }, { title: '证照名称', dataIndex: 'certName', key: 'certName' }, { title: '证照目录编码', dataIndex: 'catMainCode', key: 'catMainCode' }, { title: 'Mock状态', key: 'mockEnabled', width: 100 }, { title: '操作', key: 'action', width: 130 }]
const fetchData = async () => { loading.value = true; try { const res = await zzkApiService.list({ ...queryForm, pageNum: pagination.current, pageSize: pagination.pageSize }); tableData.value = res?.records || []; pagination.total = res?.total || 0 } finally { loading.value = false } }
const handleQuery = () => { pagination.current = 1; fetchData() }
const handleReset = () => { queryForm.catMainCode = undefined; queryForm.mockEnabled = undefined; handleQuery() }
const handleTableChange = (page: any) => { pagination.current = page.current; pagination.pageSize = page.pageSize; fetchData() }
const handleAdd = () => { drawerMode.value = 'add'; currentRecord.value = null; drawerOpen.value = true }
const handleEdit = async (record: ZzkCertTemplate) => { drawerMode.value = 'edit'; currentRecord.value = await zzkApiService.detail(record.id); drawerOpen.value = true }
const handleSuccess = () => { drawerOpen.value = false; fetchData() }
const handleToggle = async (record: ZzkCertTemplate, checked: boolean) => { await zzkApiService.toggleMock(record.id, checked ? 1 : 0); record.mockEnabled = checked ? 1 : 0; message.success('状态已更新') }
const handleDelete = (record: ZzkCertTemplate) => Modal.confirm({ title: '确认删除', content: `确定删除「${record.certName}」吗？`, async onOk() { await zzkApiService.delete(record.id); message.success('删除成功'); fetchData() } })
onMounted(fetchData)
</script>
