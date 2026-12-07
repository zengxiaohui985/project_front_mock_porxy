export default [
  {
    path: '/mock-zzk',
    name: 'MockZzk',
    component: () => import('@/modules/mock-zzk/views/List.vue'),
    meta: {
      title: '证照库'
    }
  }
]
