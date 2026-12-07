<template>
  <a-layout :class="[ns.b(), 'h-screen']">
    <!-- Header -->
    <a-layout-header :class="[ns.e('header'), 'bg-[#1890ff]']">
      <div class="text-white text-xl font-bold flex items-center h-full px-4">
        Mock 代理配置管理
      </div>
    </a-layout-header>

    <a-layout>
      <!-- Sidebar -->
      <a-layout-sider
        :class="[ns.e('sider'), 'bg-white']"
        :width="200"
        :collapsed="collapsed"
        collapsible
        @collapse="collapsed = $event"
      >
        <a-menu
          v-model:selectedKeys="selectedKeys"
          mode="inline"
          :style="{ height: '100%', borderRight: 0 }"
        >
          <a-menu-item key="home" title="首页" @click="router.push('/home')">
            <template #icon>
              <HomeOutlined />
            </template>
            首页
          </a-menu-item>
          <a-menu-item key="mock-wanda" title="万达中台" @click="router.push('/mock-wanda')">
            <template #icon>
              <SettingOutlined />
            </template>
            万达中台
          </a-menu-item>
          <a-menu-item key="mock-direct" title="直连接口" @click="router.push('/mock-direct')">
            <template #icon>
              <SettingOutlined />
            </template>
            直连接口
          </a-menu-item>
          <a-menu-item key="mock-zzk" title="证照库" @click="router.push('/mock-zzk')">
            <template #icon>
              <SettingOutlined />
            </template>
            证照库
          </a-menu-item>
          <a-menu-item key="case-compare" title="办件对比" @click="router.push('/case-compare')">
            <template #icon>
              <FileSearchOutlined />
            </template>
            办件对比
          </a-menu-item>
        </a-menu>
      </a-layout-sider>

      <!-- Main Content -->
      <a-layout-content
        :class="[ns.e('content'), 'p-4', 'bg-[#f5f7fa]', 'overflow-auto']"
      >
        <a-spin :spinning="store.spinning">
          <router-view />
        </a-spin>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, watch, onErrorCaptured } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { HomeOutlined, SettingOutlined, FileSearchOutlined } from '@ant-design/icons-vue'
import { loadInfo } from '@/stores'
import { useNamespace } from '@/utils/useNamespace'

onErrorCaptured((err, instance, info) => {
  console.error('Captured App rendering error:', err, info)
})

const router = useRouter()
const route = useRoute()
const store = loadInfo()
const ns = useNamespace('app-layout')

const collapsed = ref(false)
const selectedKeys = ref<string[]>(['home'])

// 监听路由变化，更新菜单选中状态
watch(
  () => route.path,
  (path) => {
    if (path === '/home') {
      selectedKeys.value = ['home']
    } else if (path.startsWith('/mock-wanda')) {
      selectedKeys.value = ['mock-wanda']
    } else if (path.startsWith('/mock-direct')) {
      selectedKeys.value = ['mock-direct']
    } else if (path.startsWith('/mock-zzk')) {
      selectedKeys.value = ['mock-zzk']
    } else if (path.startsWith('/case-compare')) {
      selectedKeys.value = ['case-compare']
    }
  },
  { immediate: true }
)
</script>

<style lang="scss">
@use '@/styles/mixins/mixins.scss' as *;

@include b(app-layout) {
  @include e(header) {
    height: 48px;
    line-height: 48px;
    padding: 0;
  }
  @include e(sider) {
    border-right: 1px solid #f0f0f0;
  }
  @include e(content) {
    min-height: calc(100vh - 48px);
  }
}
</style>