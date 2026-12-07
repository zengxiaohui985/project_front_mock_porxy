# Case-Compare Specification

## ADDED Requirements

### Requirement: JSON 粘贴入口

The system SHALL provide an entry page with a large text area for pasting JSON data, a [格式化] button, and a [开始对比] button.

#### Scenario: 粘贴并格式化

- GIVEN 用户打开了办件对比页面
- WHEN 用户在文本框中粘贴 JSON 字符串并点击 [格式化]
- THEN 系统对 JSON 执行 `JSON.parse` + `JSON.stringify(null, 2)` 进行美化
- AND 如果 JSON 格式不合法，弹出错误提示"JSON 格式错误"

#### Scenario: 开始对比

- GIVEN 文本框中包含合法的 JSON
- WHEN 用户点击 [开始对比]
- THEN 系统解析 JSON，提取 `data.leftCase` 和 `data.rightCase`
- AND 页面跳转到对比视图

#### Scenario: JSON 缺少 data.leftCase 或 data.rightCase

- GIVEN 文本框中包含合法的 JSON 但不包含 `data.leftCase` 和 `data.rightCase`
- WHEN 用户点击 [开始对比]
- THEN 弹出错误提示"JSON 中未找到 leftCase 和 rightCase"

### Requirement: 对比页左侧导航

The system SHALL display a fixed left sidebar with 11 items: 第一项"主表信息"，后面 10 个事项按给定顺序排列。

#### Scenario: 事项可用性

- GIVEN 左侧办件（leftCase）的 items 中包含该 itemCode
- WHEN 渲染导航栏
- THEN 该事项为黑色可点击状态

- GIVEN 左侧办件（leftCase）的 items 中不包含该 itemCode
- WHEN 渲染导航栏
- THEN 该事项为灰色不可点击状态，右侧展示"左办件无此事项"

### Requirement: 主表信息对比

The system SHALL display a three-column comparison table when "主表信息" is selected.

#### Scenario: 主表字段展示

- GIVEN 用户点击左侧栏"主表信息"
- WHEN 右侧展示对比表格
- THEN 表头三列：字段名 | 左办件值 | 右办件值
- AND 字段名显示中文，title/hover 显示英文原文
- AND 上方显示两个办件编码

### Requirement: 事项对比

The system SHALL display three sub-tabs when a specific item is selected: [基本信息], [字段信息], [材料信息].

#### Scenario: 基本信息子Tab

- GIVEN 用户点击一个事项并选中"基本信息"
- WHEN 展示基本信息表格
- THEN 显示 14 个字段的三列对比表
- AND formPrint 字段显示为 [查看] 按钮
- AND 点击 [查看] 弹窗展示格式化 JSON

#### Scenario: 字段信息子Tab

- GIVEN 用户选中"字段信息"
- WHEN 展示字段信息表格
- THEN 显示该事项对应的 fieldData 字段列表（按 itemCode 区分）
- AND 字段名显示中文，hover 显示英文
- AND 门急诊就医记录册的 display 字段显示为 [查看] 按钮，弹窗展示

#### Scenario: 材料信息子Tab

- GIVEN 用户选中"材料信息"
- WHEN 展示材料信息表格
- THEN 每份材料独立一行，三列：材料编码 | 左办件 | 右办件
- AND 每格显示材料名称和文件名，两边没有的材料显示 `—`
