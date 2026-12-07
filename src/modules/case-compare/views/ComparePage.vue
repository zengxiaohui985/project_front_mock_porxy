<template>
  <div class="space-y-4">
    <div class="card-container shadow-sd">
      <div class="section-title">办件对比</div>
      <div style="display: flex; gap: 40px; padding: 8px 4px;">
        <span><span style="color: #999;">左办件编码：</span><span style="font-family: Consolas, Monaco, monospace; font-weight: 600;">{{ leftApplyNo }}</span></span>
        <span><span style="color: #999;">右办件编码：</span><span style="font-family: Consolas, Monaco, monospace; font-weight: 600;">{{ rightApplyNo }}</span></span>
      </div>
    </div>
    <div class="card-container shadow-sd" style="padding: 0;">
      <div style="display: flex;">
        <div style="width: 176px; min-height: 500px; border-right: 1px solid #f0f0f0; background: #fafafa; border-radius: 8px 0 0 8px;">
          <div
            v-for="item in navItems"
            :key="item.key"
            :class="['nav-item', { active: selectedNav === item.key, disabled: item.disabled }]"
            @click="!item.disabled && (selectedNav = item.key)"
          >
            <template v-if="item.key === 'main'">
              <FileTextOutlined style="margin-right: 8px;" />
            </template>
            <template v-else>
              <MinusSquareOutlined v-if="selectedNav === item.key" style="margin-right: 8px; color: #1890ff;" />
              <BorderOutlined v-else style="margin-right: 8px; color: #bbb;" />
            </template>
            {{ item.label }}
          </div>
        </div>
        <div style="flex: 1; padding: 16px 20px; overflow: auto;">
          <template v-if="selectedNav === 'main'">
            <div class="compare-section-title">主表信息</div>
            <CompareTable :fields="mainFields" :leftData="leftMain" :rightData="rightMain" />
          </template>
          <template v-else-if="selectedItem">
            <a-tabs v-model:activeKey="activeSubTab" type="card" size="large">
              <a-tab-pane key="baseInfo" tab="基本信息">
                <div class="compare-section-title">基本信息</div>
                <div v-if="isCompletionItem" style="display: flex; gap: 12px; margin-bottom: 12px;">
                  <a-button type="primary" size="small" @click="handleComplete('left')">模拟办结（左）</a-button>
                  <a-button v-if="rightItem" size="small" @click="handleComplete('right')">模拟办结（右）</a-button>
                </div>
                <CompareTable
                  v-if="selectedItem?.baseInfo"
                  :fields="baseInfoFields"
                  :leftData="selectedItem.baseInfo"
                  :rightData="rightItem?.baseInfo"
                />
                <div v-else style="text-align: center; color: #999; padding: 40px 0;">左办件无基本信息</div>
              </a-tab-pane>
              <a-tab-pane key="fieldData" tab="字段信息">
                <div class="compare-section-title">字段信息</div>
                <template v-if="selectedItem?.fieldData">
                  <CompareTable
                    :fields="getFieldDataFields(selectedItem.itemCode)"
                    :leftData="selectedItem.fieldData"
                    :rightData="rightItem?.fieldData"
                    :jsonFields="['display']"
                  />
                </template>
                <div v-else style="text-align: center; color: #999; padding: 40px 0;">该事项无字段数据</div>
              </a-tab-pane>
              <a-tab-pane key="material" tab="材料信息">
                <div class="compare-section-title">材料信息</div>
                <a-table :dataSource="materialRows" :columns="materialColumns" :pagination="false" size="small" bordered>
                  <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'left'">
                      <div v-if="record.left">
                        <div>{{ record.left.stuffName }}</div>
                        <div style="color: #999; font-size: 12px;">{{ record.left.fileName }}</div>
                        <div style="color: #999; font-size: 12px;">文件ID: {{ record.left.fileId || '—' }}</div>
                        <div style="color: #999; font-size: 12px;">证件类型: {{ idCardTypeLabel(record.left.idCardType) }}</div>
                      </div>
                      <div v-else style="color: #ccc;">—</div>
                    </template>
                    <template v-else-if="column.key === 'right'">
                      <div v-if="record.right">
                        <div>{{ record.right.stuffName }}</div>
                        <div style="color: #999; font-size: 12px;">{{ record.right.fileName }}</div>
                        <div style="color: #999; font-size: 12px;">文件ID: {{ record.right.fileId || '—' }}</div>
                        <div style="color: #999; font-size: 12px;">证件类型: {{ idCardTypeLabel(record.right.idCardType) }}</div>
                      </div>
                      <div v-else style="color: #ccc;">—</div>
                    </template>
                  </template>
                </a-table>
              </a-tab-pane>
            </a-tabs>
          </template>
          <template v-else>
            <div style="text-align: center; color: #ccc; padding: 80px 0; font-size: 16px;">
              <FrownOutlined style="font-size: 32px; display: block; margin-bottom: 12px;" />
              左办件无此事项
            </div>
          </template>
        </div>
      </div>
    </div>
    <JsonPreviewModal v-model:visible="jsonModalVisible" :json="jsonPreviewContent" />
    <JsonCompareModal v-model:visible="jsonCompareVisible" :leftJson="jsonCompareLeft" :rightJson="jsonCompareRight" />
  </div>
</template>

<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { FileTextOutlined, MinusSquareOutlined, BorderOutlined, FrownOutlined } from '@ant-design/icons-vue'
import CompareTable from '../components/CompareTable.vue'
import JsonPreviewModal from '../components/JsonPreviewModal.vue'
import JsonCompareModal from '../components/JsonCompareModal.vue'
import {
  MAIN_FIELD_MAP,
  BASE_INFO_FIELD_MAP,
  FIELD_DATA_MAP,
  ITEM_CODE_ORDER,
  ITEM_NAME_MAP
} from '../utils/fieldMappings'

const jsonModalVisible = ref(false)
const jsonPreviewContent = ref('')
const openJsonPreview = (json: string) => {
  try {
    jsonPreviewContent.value = JSON.stringify(JSON.parse(json), null, 2)
  } catch {
    jsonPreviewContent.value = json
  }
  jsonModalVisible.value = true
}
provide('openJsonPreview', openJsonPreview)

const jsonCompareVisible = ref(false)
const jsonCompareLeft = ref('')
const jsonCompareRight = ref('')
const openJsonCompare = (left: any, right: any) => {
  const toJson = (v: any) => {
    if (v == null) return '{}'
    if (typeof v === 'string') return v
    return JSON.stringify(v)
  }
  jsonCompareLeft.value = toJson(left)
  jsonCompareRight.value = toJson(right)
  jsonCompareVisible.value = true
}
provide('openJsonCompare', openJsonCompare)

const rawData = JSON.parse(sessionStorage.getItem('caseCompareData') || '{}')
const data = rawData.data || rawData

const leftApplyNo = data.leftApplyNo || data?.leftCase?.applyNo || '-'
const rightApplyNo = data.rightApplyNo || data?.rightCase?.applyNo || '-'

const leftCase = data.leftCase || {}
const rightCase = data.rightCase || {}

const ITEM_CODE_ALIAS: Record<string, string> = {
  '3120W4175000CS': '3120W4175000',
  '312036025000': '11310000MB2F30661Y231203608300001',
  '11310000MB2F30661Y231203607600002': '11310000MB2F30661Y231203608300001',
  '11310000MB2F30661Y231203606800002': '11310000MB2F30661Y231203608300001'
}

function normalizeItemCode(code: string): string {
  return ITEM_CODE_ALIAS[code] || code
}

const leftItemCodes = new Set<string>()
for (const item of (leftCase.items || [])) {
  leftItemCodes.add(item.itemCode)
  const normalized = normalizeItemCode(item.itemCode)
  if (normalized !== item.itemCode) leftItemCodes.add(normalized)
}

const navItems = computed(() => [
  { key: 'main', label: '主表信息', disabled: false },
  ...ITEM_CODE_ORDER.map(code => ({
    key: code,
    label: ITEM_NAME_MAP[code] || code,
    disabled: !leftItemCodes.has(code)
  }))
])

const selectedNav = ref('main')

const mainFields = computed(() =>
  Object.keys(MAIN_FIELD_MAP).map(k => ({
    key: k,
    label: MAIN_FIELD_MAP[k],
    enLabel: k
  }))
)

const leftMain = computed(() => leftCase.main || {})
const rightMain = computed(() => rightCase.main || {})

const selectedItem = computed(() => {
  if (selectedNav.value === 'main') return null
  return (leftCase.items || []).find((i: any) =>
    i.itemCode === selectedNav.value || normalizeItemCode(i.itemCode) === selectedNav.value
  ) || null
})

const rightItem = computed(() => {
  if (selectedNav.value === 'main') return null
  return (rightCase.items || []).find((i: any) =>
    i.itemCode === selectedNav.value || normalizeItemCode(i.itemCode) === selectedNav.value
  ) || null
})

const activeSubTab = ref('baseInfo')

const COMPLETION_ITEMS = new Set(['3120W4175000', '3120W4174000', '11310000MB2F30661Y231203608300001', '0105105000-01-99', '312090172000'])

const isCompletionItem = computed(() => {
  if (!selectedItem.value) return false
  return COMPLETION_ITEMS.has(normalizeItemCode(selectedItem.value.itemCode))
})

function generateIdCard(): string {
  const year = '2026'
  const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')
  const daysInMonth = month === '02' ? 28 : ['04', '06', '09', '11'].includes(month) ? 30 : 31
  const day = String(Math.floor(Math.random() * daysInMonth) + 1).padStart(2, '0')
  const seq = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  const id17 = `310113${year}${month}${day}${seq}`
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const checkMap = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']
  let sum = 0
  for (let i = 0; i < 17; i++) sum += parseInt(id17[i]) * weights[i]
  return id17 + checkMap[sum % 11]
}

function handleComplete(side: 'left' | 'right') {
  const item = side === 'left' ? selectedItem.value : rightItem.value
  if (!item) return
  const subApplyNo = item.baseInfo?.subApplyNo || ''
  const itemName = ITEM_NAME_MAP[normalizeItemCode(item.itemCode)] || item.itemCode
  let url = `https://zwdtyjschange.sh.gov.cn/smzy/shspacelife/villageYbsl/changestatus?itemName=${encodeURIComponent(itemName)}&applyNo=${encodeURIComponent(subApplyNo)}&status=${encodeURIComponent('办结')}&itemCode=${encodeURIComponent(normalizeItemCode(item.itemCode))}`
  if (normalizeItemCode(item.itemCode) === '0105105000-01-99') {
    url += `&ResultCertNo=${generateIdCard()}`
  }
  window.open(url, '_blank')
}

const baseInfoFields = Object.keys(BASE_INFO_FIELD_MAP).map(k => ({
  key: k,
  label: BASE_INFO_FIELD_MAP[k],
  enLabel: k,
  isJson: k === 'formPrint'
}))

const getFieldDataFields = (itemCode: string) => {
  const map = FIELD_DATA_MAP[normalizeItemCode(itemCode)]
  if (!map) return []
  return Object.keys(map).filter(k => k !== 'uuid').map(k => ({
    key: k,
    label: map[k],
    enLabel: k,
    isJson: k === 'display'
  }))
}

const materialRows = computed(() => {
  const leftList = selectedItem.value?.materialList || []
  const rightList = rightItem.value?.materialList || []

  const groupByCode = (list: any[]) => {
    const map = new Map<string, any[]>()
    list.forEach((m: any) => {
      const code = m?.stuffCode || ''
      if (!map.has(code)) map.set(code, [])
      map.get(code)!.push(m)
    })
    return map
  }

  const leftByCode = groupByCode(leftList)
  const rightByCode = groupByCode(rightList)
  const allCodes = [...new Set([...leftByCode.keys(), ...rightByCode.keys()])]

  const rows: any[] = []
  for (const code of allCodes) {
    const leftItems = leftByCode.get(code) || []
    const rightItems = rightByCode.get(code) || []
    const len = Math.max(leftItems.length, rightItems.length)
    for (let i = 0; i < len; i++) {
      rows.push({
        key: `${code}_${i}`,
        stuffCode: code,
        left: leftItems[i] || null,
        right: rightItems[i] || null
      })
    }
  }
  return rows
})

function idCardTypeLabel(type: string | null | undefined): string {
  return type || '—'
}

const materialColumns = [
  { title: '材料编码', dataIndex: 'stuffCode', key: 'stuffCode', width: 150 },
  { title: '左办件', key: 'left' },
  { title: '右办件', key: 'right' }
]
</script>

<style scoped>
.nav-item {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  cursor: pointer;
  font-size: 14px;
  border-left: 3px solid transparent;
  transition: all 0.2s;
}
.nav-item:hover:not(.disabled) {
  background: #e6f4ff;
  color: #1890ff;
}
.nav-item.active {
  background: #e6f4ff;
  color: #1890ff;
  border-left-color: #1890ff;
  font-weight: 600;
}
.nav-item.disabled {
  color: #ccc;
  cursor: not-allowed;
}
.compare-section-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}
</style>
