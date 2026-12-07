<template>
  <div :class="[ns.b(), 'flex', 'items-center', 'justify-center', 'h-full']">
    <a-result status="404" title="404" sub-title="页面不存在">
      <template #extra>
        <a-button type="primary" @click="router.push('/home')">返回首页</a-button>
      </template>
    </a-result>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useNamespace } from '@/utils/useNamespace'

const router = useRouter()
const ns = useNamespace('not-found')
</script>