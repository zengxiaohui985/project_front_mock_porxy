# Proposal: 办件对比页面

## Why

开发/测试人员需要直观地对比两个婴儿出生一件事办件的所有字段数据，快速发现左右两侧办件的差异。现有系统没有此类工具，手动比对 JSON 效率低且容易遗漏。

## What Changes

- 在 mock-porxy 前端项目中新增一个"办件对比"模块
- 提供 JSON 粘贴入口页，支持格式化和校验
- 实现左右办件对比页面，左侧栏切主表/事项，右侧展示三栏对比表格
- 每个事项分基本信息、字段信息、材料信息三个子 Tab
- 字段名全部显示中文，hover 显示英文原文
- formPrint 和 display 等长 JSON 字段以弹窗查看

## Impact

- Affected specs:
  - `case-compare`
- Affected code areas:
  - 前端模块 `src/modules/case-compare/`
  - 路由配置 `src/router/index.ts`
  - 菜单配置 `src/App.vue`
- Affected components:
  - 无（纯前端，不涉及后端和公司组件）

## Non-Goals

- 不涉及后端接口，数据只存在内存中
- 不做差异自动高亮或差异统计
- 不涉及数据导出、打印
- 不与后端任何 API 对接

## Risks

- 字段名中文化映射表需要人工维护，fieldData 涉及 10 个事项各不相同的字段，工作量大但无技术风险
- JSON 粘贴方式体验一般，但当前无法解决 CORS 问题

## Acceptance Criteria

- 入口页：粘贴 JSON → [格式化] 美化并校验 → [开始对比] 进入对比页
- 对比页：左侧栏显示"主表信息" + 10 个事项，顺序正确
- 主表信息：三列表格展示 26 个字段，中文名 + hover 英文
- 事项：三个子 Tab 切换正常，内容正确
- 事项基本信息：14 个字段，formPrint 以 [查看] 按钮弹窗展示
- 事项字段信息：按 itemCode 显示对应的字段列表，display 以 [查看] 按钮弹窗展示
- 材料信息：每份材料独立一行，左右各一列
- 左办件没有的事项 → 导航栏灰显不可点 + 右侧提示"左办件无此事项"
