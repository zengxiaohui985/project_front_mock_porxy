import { createRouter, createWebHistory } from 'vue-router'
import mockWandaRoutes from '@/modules/mock-wanda/routes'
import mockDirectRoutes from '@/modules/mock-direct/routes'
import mockZzkRoutes from '@/modules/mock-zzk/routes'
import caseCompareRoutes from '@/modules/case-compare/routes'

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: {
      title: '首页'
    }
  },
  ...mockWandaRoutes,
  ...mockDirectRoutes,
  ...mockZzkRoutes,
  ...caseCompareRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router