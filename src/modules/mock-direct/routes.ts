export default [
  {
    path: '/mock-direct',
    name: 'MockDirect',
    component: () => import('@/modules/mock-direct/views/List.vue'),
    meta: {
      title: '直连接口'
    }
  }
]
