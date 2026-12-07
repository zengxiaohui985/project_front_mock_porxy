<template>
  <div class="card-container shadow-sd" style="max-width: 1200px; margin: 40px auto;">
    <div class="section-title" style="margin-bottom: 16px;">粘贴 JSON 数据</div>
    <div style="display: flex; gap: 24px;">
      <div style="flex: 1;">
        <div style="margin-bottom: 8px; font-weight: 600; color: #333;">左办件 JSON</div>
        <a-textarea v-model:value="leftJsonText" :rows="20" placeholder="请粘贴左办件 JSON 数据..." style="font-family: Consolas, Monaco, monospace;" />
        <div style="margin-top: 8px; text-align: right;">
          <a-button size="small" @click="handleFormat('left')">格式化</a-button>
        </div>
      </div>
      <div style="flex: 1;">
        <div style="margin-bottom: 8px; font-weight: 600; color: #333;">右办件 JSON</div>
        <a-textarea v-model:value="rightJsonText" :rows="20" placeholder="请粘贴右办件 JSON 数据..." style="font-family: Consolas, Monaco, monospace;" />
        <div style="margin-top: 8px; text-align: right;">
          <a-button size="small" @click="handleFormat('right')">格式化</a-button>
        </div>
      </div>
    </div>
    <div style="margin-top: 16px; text-align: center;">
      <a-button type="primary" @click="handleCompare">开始对比</a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const leftJsonText = ref('')
const rightJsonText = ref('')

const handleFormat = (side: 'left' | 'right') => {
  const text = side === 'left' ? leftJsonText.value : rightJsonText.value
  const label = side === 'left' ? '左' : '右'
  try {
    const parsed = JSON.parse(text)
    const formatted = JSON.stringify(parsed, null, 2)
    if (side === 'left') {
      leftJsonText.value = formatted
    } else {
      rightJsonText.value = formatted
    }
    message.success(`${label}办件格式化成功`)
  } catch {
    message.error(`${label}办件 JSON 格式错误`)
  }
}

function extractCase(jsonText: string): object | null {
  let parsed: any
  try {
    parsed = JSON.parse(jsonText)
  } catch {
    return null
  }
  if (parsed.applyNo || parsed.main || parsed.items) {
    return parsed
  }
  if (parsed.data?.applyNo || parsed.data?.main || parsed.data?.items) {
    return parsed.data
  }
  if (parsed.leftCase) {
    return parsed.leftCase
  }
  if (parsed.rightCase) {
    return parsed.rightCase
  }
  return parsed
}

const handleCompare = () => {
  if (!leftJsonText.value.trim()) {
    message.error('左办件 JSON 不能为空')
    return
  }
  if (!rightJsonText.value.trim()) {
    message.error('右办件 JSON 不能为空')
    return
  }

  const leftCase = extractCase(leftJsonText.value)
  if (!leftCase) {
    message.error('左办件 JSON 格式错误')
    return
  }
  const rightCase = extractCase(rightJsonText.value)
  if (!rightCase) {
    message.error('右办件 JSON 格式错误')
    return
  }

  const payload = { leftCase, rightCase }
  sessionStorage.setItem('caseCompareData', JSON.stringify(payload))
  router.push('/case-compare/compare')
}
</script>
