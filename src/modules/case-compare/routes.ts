export default [
  {
    path: '/case-compare',
    name: 'CaseCompare',
    component: () => import('@/modules/case-compare/views/EntryPage.vue'),
    meta: { title: '办件对比' }
  },
  {
    path: '/case-compare/compare',
    name: 'CaseCompareResult',
    component: () => import('@/modules/case-compare/views/ComparePage.vue'),
    meta: { title: '对比结果' }
  }
]
