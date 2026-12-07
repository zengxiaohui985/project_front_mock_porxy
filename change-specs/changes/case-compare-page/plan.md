# 办件对比页面 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有 mock-porxy 前端项目中新增"办件对比"模块，支持粘贴 JSON 并左右对比两办件的所有字段。

**Architecture:** 纯前端模块，数据在内存中。入口页粘贴 JSON，`sessionStorage` 传递数据到对比页。对比页左侧栏切主表/事项，右侧三栏表格对比。

**Tech Stack:** Vue 3 + TypeScript + ant-design-vue 4 + Tailwind CSS

---

## File Structure

**Create:**
- `src/modules/case-compare/routes.ts`
- `src/modules/case-compare/views/EntryPage.vue`
- `src/modules/case-compare/views/ComparePage.vue`
- `src/modules/case-compare/components/CompareTable.vue`
- `src/modules/case-compare/components/JsonPreviewModal.vue`
- `src/modules/case-compare/utils/fieldMappings.ts`

**Modify:**
- `src/router/index.ts` — 添加路由
- `src/App.vue` — 添加菜单项

---

### Task 1: 注册路由和菜单

**Files:**
- Create: `src/modules/case-compare/routes.ts`
- Modify: `src/router/index.ts`
- Modify: `src/App.vue`

**Details:**

路由使用 `EntryPage.vue`（入口），当用户点击"开始对比"后通过 `router.push` 跳转到对比页并携带 JSON 数据。数据用 `sessionStorage` 传递。

- [ ] **Step 1: 创建 routes.ts**

```typescript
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
```

- [ ] **Step 2: 修改 router/index.ts 添加导入和展开路由**

在 `import mockZzkRoutes from '@/modules/mock-zzk/routes'` 后面加：
```typescript
import caseCompareRoutes from '@/modules/case-compare/routes'
```

在 `...mockZzkRoutes,` 后面加：
```typescript
  ...caseCompareRoutes,
```

- [ ] **Step 3: 修改 App.vue 添加菜单项**

找到侧边栏菜单的 `a-menu-item` 列表，在证照库菜单项后面加：
```html
<a-menu-item key="/case-compare">
  <FileSearchOutlined />
  <span>办件对比</span>
</a-menu-item>
```

在 script 的 icons 导入部分加 `import { FileSearchOutlined } from '@ant-design/icons-vue'`，并在 `components` 注册。

---

### Task 2: 字段名中文化映射表

**Files:**
- Create: `src/modules/case-compare/utils/fieldMappings.ts`

**Details:**

定义所有字段的中英文映射，包括：
1. 主表字段（26 个）
2. baseInfo 字段（14 个）
3. materialList 字段（4 个展示字段）
4. 10 个事项各自的 fieldData 字段映射

- [ ] **Step 1: 创建映射表文件**

```typescript
// 主表字段中英文映射
export const MAIN_FIELD_MAP: Record<string, string> = {
  uuid: '主键UUID',
  applyNo: '联办编号',
  sceneId: '主题编码',
  sceneName: '主题名称',
  babyName: '婴儿姓名',
  babyCardType: '婴儿证件类型',
  babyCardNo: '婴儿身份证号码',
  fatherName: '父亲姓名',
  fatherCardType: '父亲证件类型',
  fatherCardNo: '父亲证件号码',
  motherName: '母亲姓名',
  motherCardType: '母亲证件类型',
  motherCardNo: '母亲身份证号',
  motherPhone: '母亲手机号',
  fatherPhone: '父亲手机号',
  hasInsurance: '是否办理生育医疗',
  hasFund: '是否办理少儿基金',
  bornOrder: '胎序',
  fetalTimes: '产次',
  motherUserId: '母亲用户ID',
  sourceType: '来源类型',
  deletedTag: '删除标识',
  gjbm: '国家编码',
  insertTime: '创建时间',
  commitFlag: '提交标记',
  commitTime: '提交时间'
}

// baseInfo 字段中英文映射
export const BASE_INFO_FIELD_MAP: Record<string, string> = {
  uuid: '主键',
  applyNo: '主办件号',
  subApplyNo: '子办件号',
  itemCode: '事项编码',
  itemName: '事项名称',
  itemUuid: '事项数据主键',
  status: '状态',
  formPrint: '套打数据',
  insertTime: '创建时间',
  commitFlag: '提交标记',
  commitTime: '提交时间',
  changFlag: '轮询标记',
  updateTime: '更新时间',
  refusalCause: '拒绝原因'
}

// 材料字段中英文映射
export const MATERIAL_FIELD_MAP: Record<string, string> = {
  stuffCode: '材料编码',
  stuffName: '材料名称',
  fileName: '文件名称',
  fileId: '文件标识'
}

// 事项列表顺序
export const ITEM_CODE_ORDER: string[] = [
  '3120W4175000',
  '3120W4174000',
  '0105105000-01-99',
  '3120W0108000',
  '312090172000',
  '312036025000',
  '312090031000',
  '312003124000',
  '133100005017707326231209901200201',
  '113100000024260723231200269800001'
]

// 事项名称映射
export const ITEM_NAME_MAP: Record<string, string> = {
  '3120W4175000': '出生医学证明申领',
  '3120W4174000': '生育医学证明申领',
  '0105105000-01-99': '申报出生登记',
  '3120W0108000': '预防接种记录查询',
  '312090172000': '新版社保卡申领',
  '312036025000': '办理居民医保受理',
  '312090031000': '办理门急诊就医记录册',
  '312003124000': '医保生育保险审核',
  '133100005017707326231209901200201': '少儿住院互助基金',
  '113100000024260723231200269800001': '科学育儿指导服务登记'
}

// 各事项 fieldData 字段中英文映射
export const FIELD_DATA_MAP: Record<string, Record<string, string>> = {
  // 出生医学证明申领
  '3120W4175000': {
    uuid: '主键',
    MOTHER_NAME: '母亲姓名',
    MOTHER_AGE: '母亲年龄',
    MOTHER_DATE_OF_BIRTH: '母亲出生日期',
    MOTHER_NATIONAITY: '母亲国籍',
    MOTHER_ETHNIC_GROUP: '母亲民族',
    MOTHER_PROVENCE: '母亲地址省',
    MOTHER_CITY: '母亲地址市',
    MOTHER_COUNTY: '母亲地址区县',
    MOTHER_TOWN: '母亲地址镇',
    MOTHER_STREET: '母亲地址街道',
    MOTHER_ROOM: '母亲地址门牌号码',
    Mother_Address: '母亲住址',
    MOTHER_ID_TYPE: '母亲证件类型',
    MOTHER_ID_NUMBER: '母亲证件号码',
    MOTHER_ID_TYPE_OTHER: '母亲其他证件类型',
    MOTHER_WOKING_UNIT: '母亲工作单位',
    MOTHER_EDUCATION: '母亲文化程度',
    Mother_dateInHu: '母亲在沪时间',
    MOTHER_OCCUPATION: '母亲职业',
    MOTHER_CONTECT_NUM: '母亲联系电话',
    FATHER_NAME: '父亲姓名',
    FATHER_AGE: '父亲年龄',
    FATHER_DATE_OF_BIRTH: '父亲出生日期',
    FATHER_NATIONAITY: '父亲国籍',
    FATHER_ETHNIC_GROUP: '父亲民族',
    FATHER_PROVENCE: '父亲地址省',
    FATHER_CITY: '父亲地址市',
    FATHER_COUNTY: '父亲地址区县',
    FATHER_TOWN: '父亲地址镇',
    FATHER_STREET: '父亲地址街道',
    FATHER_ROOM: '父亲地址门牌号码',
    Father_Address: '父亲住址',
    FATHER_ID_TYPE: '父亲证件类型',
    FATHER_ID_NUMBER: '父亲证件号码',
    FATHER_ID_TYPE_OTHER: '父亲其他证件类型',
    FATHER_CONTECT_NUM: '父亲联系电话',
    FATHER_WOKING_UNIT: '父亲工作单位',
    FATHER_EDUCATION: '父亲教育程度',
    FATHER_OCCUPATION: '父亲职业',
    Father_DateInHu: '父亲在沪时间',
    ADDRESS_PROVENCE: '现居地址省',
    ADDRESS_CITY: '现居地址市',
    ADDRESS_COUNTRY: '现居地址区县',
    ADDRESS_TOWN: '现居地址镇',
    ADDRESS_STREET: '现居地址街道',
    ADDRESS_ROOM: '现居地址门牌号',
    ADDRESS_LIVE: '现居地址',
    ADDRESS_NATIONAL: '现住址国籍',
    MOTHER_xzqhdm: '母亲行政区划代码',
    FATHER_xzqhdm: '父亲行政区划代码',
    LIVE_XZQHDM: '居住行政区划代码',
    NEONATAL_NAME: '新生儿姓名',
    GENDER: '新生儿性别',
    TIME_OF_BIRTH: '出生时间',
    GESTATIONAL_AGE: '出生孕周',
    GESTATIONAL_DAYS: '出生孕周天数',
    BIRTH_WEIGHT: '出生体重(g)',
    BIRTH_LENGTH: '出生身长(cm)',
    FETAL_BIRTH: '出生胎数',
    DEFORMITY: '是否畸形',
    CSQXBM: '出生缺陷编码',
    CSQXMC: '出生缺陷名称',
    FETAL_NUMBER: '出生孕次',
    FETAL_TIMES: '出生产次',
    BIRTH_SEQEUNCE: '出生胎序',
    MEDICAL_INSTITUTIONS: '出生机构编码',
    MEDICAL_INSTITUTIONS_NAME: '接生机构名称',
    FMFSDFL: '分娩方式大分类',
    FMFS: '分娩方式',
    HOSPITAL_NUM: '住院号',
    BIRTH_ADDRESS_TYPE: '出生地点分类',
    BIRTH_ADDRESS_OTHER: '出生地点分类其他',
    BIRTH_ATTENDANTS: '接生人员',
    Apgar_1: 'Apgar 1分钟评分',
    Apgar_5: 'Apgar 5分钟评分',
    Apgar_10: 'Apgar 10分钟评分',
    CHILD_ADDRESS: '婴儿申报户口分类地址类型',
    LQFS: '领取方式',
    LHLX: '落户类型',
    MZ: '民族',
    ZQYYSJ: '自取预约时间',
    SHR_SHEN: '收货人地址省',
    SHR_SHI: '收货人地址市',
    SHR_QU: '收货人地址区',
    SHR_XXDZ: '收货人详细地址',
    SHR_NAME: '收货人姓名',
    SHR_PHONE: '收货人联系电话',
    SHR_ZIP: '收货人邮政编码',
    SYFS: '受孕方式'
  },
  // 生育医学证明申领
  '3120W4174000': {
    // 同 3120W4175000，复制过去去掉 LHLX、SYFS，加上 gjbm、yid
    // 这里省略具体内容，实现时复制并调整
  },
  // 申报出生登记
  '0105105000-01-99': {
    uuid: '主键',
    xm: '姓名',
    xb: '性别',
    mz: '民族',
    csrq: '出生日期',
    yhzgx: '与户主关系',
    lhlx: '落户类型',
    mqzjhm: '母亲证件号码',
    mqxm: '母亲姓名',
    fqzjhm: '父亲证件号码',
    fqxm: '父亲姓名',
    sbrxm: '申报人姓名',
    sbrzjhm: '申报人证件号码',
    sbrgx: '申报人关系',
    sblxhd: '申报人联系电话',
    cszmbh: '出生证明编码'
  },
  '3120W0108000': {
    uuid: '主键',
    xm: '母亲姓名',
    zjlx: '母亲证件类型',
    zjhm: '母亲证件号码',
    wcexm: '新生儿姓名',
    xb: '新生儿性别',
    birthorder: '出生胎序',
    csrq: '出生时间',
    csyxzmbh: '新生儿出生证编号',
    xsezjlx: '新生儿证件类型',
    xsezjhm: '新生儿证件号码',
    xsehjdzshen: '新生儿户籍省',
    xsehjdzshi: '新生儿户籍市',
    xsehjdzxian: '新生儿户籍区县',
    xsehjdzjiedao: '新生儿户籍乡镇街道',
    xsehjdzjuwei: '新生儿户籍居委村',
    xseaddressHuji: '新生儿户籍地址'
  },
  '312090172000': {
    uuid: '主键',
    ywdjh: '业务单据号',
    jytgm: '校验通过码',
    fwyh: '服务银行',
    slqx: '申领区县',
    xm: '姓名',
    xb: '性别',
    csrq: '出生日期',
    gj: '国籍',
    mz: '民族',
    zy: '职业',
    zjlx: '证件类型',
    zjqsrq: '证件起始日期',
    zjjzrq: '证件截止日期',
    zjhm: '证件号码',
    sjhm: '手机号码',
    gddh: '固定电话',
    txdz: '通讯地址',
    txdzYb: '通讯地址邮编',
    zsdz: '指定投递地址',
    yb: '指定投递地址邮编',
    bxzlsqwd: '备选自领社区网点代码',
    dbrXm: '代办人姓名',
    dbrLxdh: '代办人联系电话',
    dbrZjlx: '代办人证件类型',
    dbrZjhm: '代办人证件号码',
    dbrYsqrgx: '代办人与申请人关系',
    bz: '备注'
  },
  '312036025000': {
    uuid: '主键',
    cbnd1: '参保年度1',
    cbnd2: '参保年度2',
    xm: '新生儿姓名',
    xb: '性别',
    mz: '民族',
    xsezjlx: '新生儿证件类型',
    xsezjhm: '新生儿证件号码',
    csrq: '出生日期',
    hkxz: '户口性质',
    hjs: '户籍省份',
    hjq: '户籍区',
    hjjd: '户籍街道',
    hjdz: '户籍地地址',
    hjyb: '户籍地邮编',
    jzs: '居住省份',
    jzq: '居住区',
    jzjd: '居住街道',
    jzdz: '居住地地址',
    jzyb: '居住邮编',
    dbrxm: '代办人姓名',
    dbrzjlx: '代办人证件类型',
    dbrzjhm: '代办人证件号码',
    dbrlxdh: '代办人联系电话',
    gx: '代办人与新生儿关系'
  },
  '312090031000': {
    uuid: '主键',
    agentname1: '委托人姓名',
    agentidno1: '委托人身份证号',
    sbkh: '社保卡号',
    sex: '性别',
    jzprovince: '居住地省份',
    suborganname: '受理中心名称',
    hjregion: '户籍地区',
    suborgancode: '受理中心编码',
    jzregion: '居住地区',
    jzneighborhood: '居住地街镇',
    idno: '证件号码',
    hjcity: '户籍地市',
    hjneighborhood: '户籍地街镇',
    nationality: '民族',
    hjprovince: '户籍地省份',
    birthday: '出生日期',
    cellno: '手机号码',
    idtype: '证件类型',
    jzcity: '居住地市',
    fullname: '姓名',
    recievertype: '返回件获取方式',
    recievername: '收件人姓名',
    recieverphone: '收件人联系方式',
    recieverprov: '收件人省份',
    recievercity: '收件人市',
    recieverarea: '收件人区',
    recieveraddress: '收件人地址',
    recieverzipcode: '收件人邮编',
    logistics: '收件物流选择',
    display: '展示数据'
  },
  '312003124000': {
    uuid: '主键',
    zjlx: '证件类型',
    sfzh: '身份证号',
    xm: '姓名',
    sclcsj: '生产或流产时间',
    hjq: '户籍区',
    hjszjd: '户籍所在地街道',
    hjszyzbm: '户籍所在地邮政编码',
    lxdh: '联系电话',
    lxdz: '联系地址',
    yhkhh: '银行开户行',
    yhzh: '银行账号',
    yljgszq: '生产或流产医疗机构所在地',
    yljgmc: '医疗机构名称',
    syts: '胎数',
    rzsj: '生产孕期',
    scfs: '分娩方式',
    ycfqk: '孕产妇情况',
    lcfs: '流产类型',
    lx: '业务类型',
    rylx: '人员类型',
    source: '来源',
    lxdzyzbm: '联系地址邮政编码',
    lxdzqx: '联系地址所在区县',
    lxdzszq: '联系地址所在市区'
  },
  '133100005017707326231209901200201': {
    uuid: '主键',
    xm: '姓名',
    jfdw: '参保登记单位编码',
    jfdwmc: '参保登记单位名称',
    sfzh: '身份证号',
    lxrxm: '监护人姓名',
    hjq: '户籍所在区',
    lxdh: '联系电话',
    csrq: '出生日期',
    hjdz: '户籍详细地址',
    rylb: '人员类别',
    cbnd: '参保年度',
    xb: '性别',
    isRhfl: '是否人户分离',
    jfje: '缴费金额',
    jfzje: '缴费总金额',
    zjlx: '证件类型',
    birthCertNo: '出生证明编码'
  },
  '113100000024260723231200269800001': {
    uuid: '主键',
    motherName: '母亲姓名',
    motherCardType: '母亲证件类型',
    motherCardNum: '母亲证件号码',
    motherMobilePhone: '母亲手机号',
    fatherName: '父亲姓名',
    fatherCardType: '父亲证件类型',
    fatherCardNum: '父亲证件号码',
    fatherMobilePhone: '父亲手机号',
    receivePerson: '收件人',
    receivePhone: '收件人联系电话',
    receiveProvince: '收件人省',
    receiveCity: '收件人市',
    receiveDistrict: '收件人区',
    receiveAddress: '收件人详细地址',
    createTime: '创建时间',
    updateTime: '修改时间',
    remark: '备注',
    childName: '婴幼儿姓名',
    sex: '婴幼儿性别',
    birthday: '婴幼儿出生日期',
    cardType: '婴幼儿证件类型',
    cardNum: '婴幼儿证件号码',
    registerProvince: '婴幼儿户籍所在省',
    registerCity: '婴幼儿户籍所在市',
    registerDistrict: '婴幼儿户籍所在区',
    registerStreet: '婴幼儿户籍所在街道',
    registerCommittee: '婴幼儿户籍所在居委',
    registerAddress: '婴幼儿户籍地址',
    liveProvince: '婴幼儿居住所在省',
    liveCity: '婴幼儿居住所在市',
    liveDistrict: '婴幼儿居住所在区',
    liveStreet: '婴幼儿居住所在街道',
    liveCommittee: '婴幼儿居住所在居委',
    liveAddress: '婴幼儿居住地址',
    registrationTime: '科学育儿服务登记时间'
  }
}
```

---

### Task 3: 入口页

**Files:**
- Create: `src/modules/case-compare/views/EntryPage.vue`
- Create: `src/modules/case-compare/services/api.ts`（空文件占位，保持模块统一）

- [ ] **Step 1: 创建 services/api.ts**

空文件，仅导出，保持模块结构一致。

- [ ] **Step 2: 创建 EntryPage.vue**

```vue
<template>
  <div class="card-container shadow-sd" style="max-width: 800px; margin: 40px auto;">
    <div class="section-title" style="margin-bottom: 16px;">粘贴 JSON 数据</div>
    <a-textarea v-model:value="jsonText" :rows="20" placeholder="请粘贴 JSON 数据..." style="font-family: Consolas, Monaco, monospace;" />
    <div style="margin-top: 16px; text-align: right;">
      <a-space>
        <a-button @click="handleFormat">格式化</a-button>
        <a-button type="primary" @click="handleCompare">开始对比</a-button>
      </a-space>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const jsonText = ref('')

const handleFormat = () => {
  try {
    const parsed = JSON.parse(jsonText.value)
    jsonText.value = JSON.stringify(parsed, null, 2)
    message.success('格式化成功')
  } catch {
    message.error('JSON 格式错误')
  }
}

const handleCompare = () => {
  try {
    const parsed = JSON.parse(jsonText.value)
    if (!parsed.data?.leftCase || !parsed.data?.rightCase) {
      message.error('JSON 中未找到 data.leftCase 和 data.rightCase')
      return
    }
    sessionStorage.setItem('caseCompareData', jsonText.value)
    router.push('/case-compare/compare')
  } catch {
    message.error('JSON 格式错误')
  }
}
</script>
```

---

### Task 4: 对比页主组件

**Files:**
- Create: `src/modules/case-compare/views/ComparePage.vue`

包含左右分栏布局、左侧导航、右侧内容区路由。

- [ ] **Step 1: 创建 ComparePage.vue**

```vue
<template>
  <div class="card-container shadow-sd">
    <!-- 办件编码头 -->
    <div style="display: flex; gap: 40px; padding: 12px 16px; font-weight: bold; border-bottom: 1px solid #f0f0f0;">
      <span>左办件编码: {{ data?.leftApplyNo || data?.data?.leftApplyNo || '-' }}</span>
      <span>右办件编码: {{ data?.rightApplyNo || data?.data?.rightApplyNo || '-' }}</span>
    </div>
    <div style="display: flex;">
      <!-- 左侧导航 -->
      <div style="width: 160px; min-height: 500px; border-right: 1px solid #f0f0f0; padding: 8px 0;">
        <div
          v-for="item in navItems"
          :key="item.key"
          :class="['nav-item', { active: selectedNav === item.key, disabled: item.disabled }]"
          @click="!item.disabled && (selectedNav = item.key)"
        >
          {{ item.label }}
        </div>
      </div>
      <!-- 右侧内容 -->
      <div style="flex: 1; padding: 16px; overflow: auto;">
        <template v-if="selectedNav === 'main'">
          <CompareTable :fields="mainFields" :leftData="leftMain" :rightData="rightMain" />
        </template>
        <template v-else-if="selectedItem">
          <!-- 子 Tab -->
          <a-tabs v-model:activeKey="activeSubTab">
            <a-tab-pane key="baseInfo" tab="基本信息">
              <CompareTable
                v-if="selectedItem?.baseInfo"
                :fields="baseInfoFields"
                :leftData="selectedItem.baseInfo"
                :rightData="rightItem?.baseInfo"
              />
              <div v-else>左办件无基本信息</div>
            </a-tab-pane>
            <a-tab-pane key="fieldData" tab="字段信息">
              <template v-if="selectedItem?.fieldData">
                <CompareTable
                  :fields="getFieldDataFields(selectedItem.itemCode)"
                  :leftData="selectedItem.fieldData"
                  :rightData="rightItem?.fieldData"
                  :jsonFields="['display']"
                />
              </template>
              <div v-else>该事项无字段数据</div>
            </a-tab-pane>
            <a-tab-pane key="material" tab="材料信息">
              <!-- 材料信息表格 -->
              <a-table :dataSource="materialRows" :columns="materialColumns" :pagination="false" size="small" bordered>
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'left'">
                    <div v-if="record.left">
                      <div>{{ record.left.stuffName }}</div>
                      <div style="color: #999;">{{ record.left.fileName }}</div>
                    </div>
                    <div v-else style="color: #ccc;">—</div>
                  </template>
                  <template v-else-if="column.key === 'right'">
                    <div v-if="record.right">
                      <div>{{ record.right.stuffName }}</div>
                      <div style="color: #999;">{{ record.right.fileName }}</div>
                    </div>
                    <div v-else style="color: #ccc;">—</div>
                  </template>
                </template>
              </a-table>
            </a-tab-pane>
          </a-tabs>
        </template>
        <template v-else>
          <div style="text-align: center; color: #999; padding: 80px 0;">左办件无此事项</div>
        </template>
      </div>
    </div>
    <!-- JSON 预览弹窗 -->
    <JsonPreviewModal v-model:visible="jsonModalVisible" :json="jsonPreviewContent" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import CompareTable from '../components/CompareTable.vue'
import JsonPreviewModal from '../components/JsonPreviewModal.vue'
import {
  MAIN_FIELD_MAP,
  BASE_INFO_FIELD_MAP,
  FIELD_DATA_MAP,
  ITEM_CODE_ORDER,
  ITEM_NAME_MAP
} from '../utils/fieldMappings'

// 提取暴露 jsonModalVisible / jsonPreviewContent / openJsonPreview
const router = useRouter()
const jsonModalVisible = ref(false)
const jsonPreviewContent = ref('')
const openJsonPreview = (json: string) => {
  try {
    jsonPreviewContent.value = JSON.stringify(JSON.parse(json), null, 2)
  } catch {
    jsonPreviewContent.value = json
  }
  jsonModalVisible.value = true
}

// 从所有子组件中暴露 openJsonPreview
// (CompareTable 内部通过 emit 或 provide/inject 调用)

// 解析数据
const rawData = JSON.parse(sessionStorage.getItem('caseCompareData') || '{}')
const data = rawData.data || rawData

const leftCase = data.leftCase || {}
const rightCase = data.rightCase || {}

// 左侧导航项
const leftItemCodes = new Set((leftCase.items || []).map((i: any) => i.itemCode))

const navItems = computed(() => [
  { key: 'main', label: '主表信息', disabled: false },
  ...ITEM_CODE_ORDER.map(code => ({
    key: code,
    label: ITEM_NAME_MAP[code] || code,
    disabled: !leftItemCodes.has(code)
  }))
])

const selectedNav = ref('main')

// 主表字段
const mainFields = computed(() =>
  Object.keys(MAIN_FIELD_MAP).map(k => ({
    key: k,
    label: MAIN_FIELD_MAP[k],
    enLabel: k
  }))
)

const leftMain = computed(() => leftCase.main || {})
const rightMain = computed(() => rightCase.main || {})

// 事项选择
const selectedItem = computed(() => {
  if (selectedNav.value === 'main') return null
  return (leftCase.items || []).find((i: any) => i.itemCode === selectedNav.value) || null
})

const rightItem = computed(() => {
  if (selectedNav.value === 'main') return null
  return (rightCase.items || []).find((i: any) => i.itemCode === selectedNav.value) || null
})

const activeSubTab = ref('baseInfo')

// baseInfo 字段
const baseInfoFields = Object.keys(BASE_INFO_FIELD_MAP).map(k => ({
  key: k,
  label: BASE_INFO_FIELD_MAP[k],
  enLabel: k,
  isJson: k === 'formPrint',
  onView: k === 'formPrint' ? (val: string) => openJsonPreview(val) : undefined
}))

// fieldData 字段
const getFieldDataFields = (itemCode: string) => {
  const map = FIELD_DATA_MAP[itemCode]
  if (!map) return []
  return Object.keys(map).filter(k => k !== 'uuid').map(k => ({
    key: k,
    label: map[k],
    enLabel: k,
    isJson: k === 'display',
    onView: k === 'display' ? (val: string) => openJsonPreview(val) : undefined
  }))
}

// 材料信息
const materialRows = computed(() => {
  const leftMaterials = selectedItem.value?.materialList || []
  const rightMaterials = rightItem.value?.materialList || []
  const maxLen = Math.max(leftMaterials.length, rightMaterials.length)
  const rows = []
  for (let i = 0; i < maxLen; i++) {
    rows.push({
      key: i,
      stuffCode: leftMaterials[i]?.stuffCode || rightMaterials[i]?.stuffCode || '',
      left: leftMaterials[i] || null,
      right: rightMaterials[i] || null
    })
  }
  return rows
})

const materialColumns = [
  { title: '材料编码', dataIndex: 'stuffCode', key: 'stuffCode', width: 150 },
  { title: '左办件', key: 'left' },
  { title: '右办件', key: 'right' }
]
</script>

<style scoped>
.nav-item {
  padding: 10px 16px;
  cursor: pointer;
  font-size: 14px;
  border-left: 3px solid transparent;
  transition: all 0.2s;
}
.nav-item:hover:not(.disabled) {
  background: #f5f7fa;
  color: #1677ff;
}
.nav-item.active {
  background: #e6f4ff;
  color: #1677ff;
  border-left-color: #1677ff;
  font-weight: bold;
}
.nav-item.disabled {
  color: #ccc;
  cursor: not-allowed;
}
</style>
```

**注：** 这个组件需要设计好 `provide/inject` 透传 `openJsonPreview`，或者通过 `CompareTable` 的 emit 冒泡。建议使用 `provide`：

在 ComparePage.vue 的 script setup 中：
```typescript
import { provide } from 'vue'
provide('openJsonPreview', openJsonPreview)
```

在 CompareTable.vue 中使用 `inject` 获取。

---

### Task 5: CompareTable 通用组件

**Files:**
- Create: `src/modules/case-compare/components/CompareTable.vue`

- [ ] **Step 1: 创建 CompareTable.vue**

```vue
<template>
  <a-table :dataSource="rows" :columns="columns" :pagination="false" size="small" bordered>
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'field'">
        <span :title="record.enLabel">{{ record.label }}</span>
      </template>
      <template v-else-if="column.key === 'left'">
        <template v-if="record.leftIsJson && record.leftValue">
          <a-button type="link" size="small" @click="record.leftOnView?.(record.leftValue)">查看</a-button>
        </template>
        <template v-else>
          {{ record.leftValue ?? '—' }}
        </template>
      </template>
      <template v-else-if="column.key === 'right'">
        <template v-if="record.rightIsJson && record.rightValue">
          <a-button type="link" size="small" @click="record.rightOnView?.(record.rightValue)">查看</a-button>
        </template>
        <template v-else>
          {{ record.rightValue ?? '—' }}
        </template>
      </template>
    </template>
  </a-table>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'

interface FieldDef {
  key: string
  label: string
  enLabel?: string
  isJson?: boolean
  onView?: (val: string) => void
}

const props = defineProps<{
  fields: FieldDef[]
  leftData: Record<string, any> | null
  rightData: Record<string, any> | null
  jsonFields?: string[]
}>()

const openJsonPreview = inject<(val: string) => void>('openJsonPreview')

const rows = computed(() =>
  props.fields.map(f => ({
    key: f.key,
    label: f.label,
    enLabel: f.enLabel || f.key,
    leftValue: props.leftData?.[f.key],
    rightValue: props.rightData?.[f.key],
    leftIsJson: f.isJson || (props.jsonFields || []).includes(f.key),
    rightIsJson: f.isJson || (props.jsonFields || []).includes(f.key),
    leftOnView: f.isJson ? f.onView : undefined,
    rightOnView: f.isJson ? f.onView : undefined
  }))
)

const columns = [
  { title: '字段名', key: 'field', width: 200 },
  { title: '左办件值', key: 'left' },
  { title: '右办件值', key: 'right' }
]
</script>
```

---

### Task 6: JSON 预览弹窗

**Files:**
- Create: `src/modules/case-compare/components/JsonPreviewModal.vue`

- [ ] **Step 1: 创建 JsonPreviewModal.vue**

```vue
<template>
  <a-modal :open="visible" title="JSON 预览" @cancel="emit('update:visible', false)" :footer="null" width="800px">
    <pre style="max-height: 500px; overflow: auto; background: #f5f7fa; padding: 16px; border-radius: 4px; font-size: 13px; font-family: Consolas, Monaco, monospace; white-space: pre-wrap;">{{ json }}</pre>
  </a-modal>
</template>

<script setup lang="ts">
defineProps<{ visible: boolean; json: string }>()
const emit = defineEmits<{ (e: 'update:visible', v: boolean): void }>()
</script>
```

---

### Task 7: 补充生育医学证明 fieldData 映射 + 验证构建

**Files:**
- Modify: `src/modules/case-compare/utils/fieldMappings.ts`

- [ ] **Step 1: 补充 3120W4174000（生育医学证明）字段映射**

拷贝 `3120W4175000` 的映射，去掉 `LHLX` 和 `SYFS`，加上 `gjbm` 和 `yid`。

- [ ] **Step 2: 构建验证**

```bash
npm run build
```

Expected: 构建成功，无报错。

- [ ] **Step 3: 功能验证**

手动测试：用你提供的示例 JSON 数据粘贴 → 格式化 → 开始对比 → 验证所有 tab 和子 tab 显示正确。

---

## 安全实现任务

无。本页面纯前端展示，不涉及网络请求或用户数据提交。
