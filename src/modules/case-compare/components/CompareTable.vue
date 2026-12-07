<template>
  <a-table :dataSource="rows" :columns="columns" :pagination="false" size="small" bordered>
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'field'">
        <span class="field-name" :title="record.enLabel">{{ record.label }}</span>
      </template>
      <template v-else-if="column.key === 'left'">
        <template v-if="record.isJson && (record.leftValue != null || record.rightValue != null)">
          <a-tag color="blue" style="cursor: pointer;" @click="openJsonCompare(record.leftValue, record.rightValue)">查看</a-tag>
        </template>
        <template v-else-if="record.isJson">
          <span style="color: #ccc;">—</span>
        </template>
        <template v-else>
          <span class="cell-value">{{ record.leftDisplay }}</span>
        </template>
      </template>
      <template v-else-if="column.key === 'right'">
        <template v-if="record.isJson">
          <span style="color: #ccc;">—</span>
        </template>
        <template v-else>
          <span class="cell-value">{{ record.rightDisplay }}</span>
        </template>
      </template>
    </template>
  </a-table>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'

interface FieldDef {
  key: string
  label: string
  enLabel?: string
  isJson?: boolean
}

const props = defineProps<{
  fields: FieldDef[]
  leftData: Record<string, any> | null
  rightData: Record<string, any> | null
  jsonFields?: string[]
}>()

const openJsonCompare = inject<(left: string, right: string) => void>('openJsonCompare')

const rows = computed(() =>
  props.fields.map(f => {
    const leftRaw = props.leftData?.[f.key]
    const rightRaw = props.rightData?.[f.key]
    const isJson = f.isJson || (props.jsonFields || []).includes(f.key)
    return {
      key: f.key,
      label: f.label,
      enLabel: f.enLabel || f.key,
      leftValue: leftRaw,
      rightValue: rightRaw,
      isJson,
      leftDisplay: leftRaw === undefined || leftRaw === null ? '—' : String(leftRaw),
      rightDisplay: rightRaw === undefined || rightRaw === null ? '—' : String(rightRaw)
    }
  })
)

const columns = [
  { title: '字段名', key: 'field', width: 200, customHeaderCell: () => ({ style: 'background: #fafafa; font-weight: 700;' }) },
  { title: '左办件值', key: 'left', customHeaderCell: () => ({ style: 'background: #fafafa; font-weight: 700;' }) },
  { title: '右办件值', key: 'right', customHeaderCell: () => ({ style: 'background: #fafafa; font-weight: 700;' }) }
]
</script>

<style scoped>
.field-name {
  font-weight: 600;
  color: #333;
}
.cell-value {
  color: #555;
  word-break: break-all;
}
</style>
