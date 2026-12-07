export default [
  {
    path: '/mock-wanda',
    name: 'MockWanda',
    component: () => import('@/modules/mock-wanda/views/List.vue'),
    meta: {
      title: '万达中台'
    }
  }
]
