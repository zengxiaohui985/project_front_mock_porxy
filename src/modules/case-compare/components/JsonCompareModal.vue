<template>
  <a-modal :open="visible" title="JSON 对比" @cancel="emit('update:visible', false)" :footer="null" width="900px">
    <div v-if="rows.length === 0" style="text-align: center; color: #999; padding: 40px 0;">两侧均无数据</div>
    <a-table v-else :dataSource="rows" :columns="columns" :pagination="false" size="small" bordered>
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'key'">
          <span class="field-name" :title="record.keyEn">{{ record.key }}</span>
        </template>
        <template v-else>
          <span class="cell-value">{{ record[column.key] ?? '—' }}</span>
        </template>
      </template>
    </a-table>
  </a-modal>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  visible: boolean
  leftJson: string
  rightJson: string
}>()
const emit = defineEmits<{ (e: 'update:visible', v: boolean): void }>()

const rows = computed(() => {
  let leftObj: Record<string, any> = {}
  let rightObj: Record<string, any> = {}
  try { leftObj = JSON.parse(props.leftJson || '{}') } catch { leftObj = {} }
  try { rightObj = JSON.parse(props.rightJson || '{}') } catch { rightObj = {} }
  const keys = [...new Set([...Object.keys(leftObj), ...Object.keys(rightObj)])]
  return keys.map(k => ({
    key: k,
    keyEn: k,
    left: leftObj[k] === undefined || leftObj[k] === null ? null : String(leftObj[k]),
    right: rightObj[k] === undefined || rightObj[k] === null ? null : String(rightObj[k])
  }))
})

const columns = [
  { title: '字段名', key: 'key', width: 220 },
  { title: '左办件值', key: 'left', width: 320 },
  { title: '右办件值', key: 'right', width: 320 }
]
</script>

<style scoped>
.field-name {
  font-weight: 600;
  color: #333;
  font-family: Consolas, Monaco, monospace;
  font-size: 13px;
}
.cell-value {
  color: #555;
  word-break: break-all;
  font-size: 13px;
}
</style>
