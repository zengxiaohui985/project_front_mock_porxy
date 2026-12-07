<template>
  <div :class="[ns.b(), 'p-6']">
    <div class="card-container">
      <div class="section-title">欢迎使用 Mock 代理配置管理系统</div>
      <div class="text-gray-500">
        本系统用于管理三类 Mock 能力：万达中台、直连接口、证照库。
      </div>
      <div class="mt-4">
        <a-space>
          <a-button type="primary" @click="router.push('/mock-wanda')">万达中台</a-button>
          <a-button @click="router.push('/mock-direct')">直连接口</a-button>
          <a-button @click="router.push('/mock-zzk')">证照库</a-button>
        </a-space>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useNamespace } from '@/utils/useNamespace'

const router = useRouter()
const ns = useNamespace('home')
</script>

<style lang="scss">
@use '@/styles/mixins/mixins.scss' as *;

@include b(home) {
  // 可扩展样式
}
</style>