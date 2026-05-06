# session-handoff.md

## 2026-05-06 当前状态

本地项目看板第一版已经具备这些核心能力：

- 左侧四列项目看板
- 右侧 Agent 操作侧栏
- 弹框新增项目
- dnd-kit 拖拽排序与跨列改状态
- IndexedDB 本地持久化
- `/api/agent` 自然语言动作解析

## 本轮与近期改动

### 1. 项目卡片可直接删除

- 恢复了左侧项目卡片的直接删除入口
- 删除能力不再只依赖 Agent 面板
- 删除后会同步更新 IndexedDB，并归一化列内顺序

### 2. Agent 侧栏可展开 / 收起

- 在 `ProjectBoardApp` 中新增侧栏展开状态
- 右侧 Agent 侧栏支持展开和收起
- 收起后保留细侧边和展开按钮
- 左侧看板会真实拿回空间

当前宽度 token：

- 展开：`--agent-panel-width = 380px`
- 收起：`--agent-panel-collapsed-width = 64px`

### 3. 文档清理

- 重写了 `docs/PRODUCT.md`
- 重写了 `docs/ARCHITECTURE.md`
- 清理了此前的乱码文档

### 4. 空看板引导位置优化

- 移除了原先浮在四列中间的空态插画层
- 改为放在标题区下方的轻量引导卡
- 避免遮挡列头、状态徽章和列内“拖入或新增”入口

### 5. 纯样式重构：空态引导卡 + Agent 侧栏

- 空看板引导区改为轻量引导卡，常驻 DOM，通过 `display: none` 控制显示与隐藏
- 看板右上角“新增项目”保留为次级 ghost 操作
- Agent 侧栏改为“Header 卡 + 会话 / 输入一体化下段”的两段式布局
- 输入区已改成 `focus-within` 高亮的一体化容器
- 两个工具图标已并入输入区工具条
- 本轮没有改动 props、状态逻辑、事件名和 store

### 6. 左栏顶部节奏连续压缩

- 收紧了左栏标题区与列区之间的纵向间距
- 主标题、副标题、空态引导卡之间的留白继续压缩
- 右上角“新增项目”按钮尺寸缩小，更像次级操作

### 7. 左栏顶部 token 收口

- 把顶部区域里几处手写像素值收回到现有 spacing / control token
- 顶部现在更接近统一的 4 / 8 / 12 节奏

### 8. 模板与快捷指令改为覆盖输入

- 输入区左下两个工具按钮里，“切换模板”和“快捷指令”现在会直接覆盖当前输入框内容
- 右侧 Header 里的“新增 / 修改 / 删除”快捷按钮仍然保持追加式写入

### 9. Agent 侧栏悬浮化

- 右侧 Agent 侧栏外层改成了带完整边框、圆角和阴影的悬浮卡
- 与页面顶部、底部、右侧留出固定呼吸边距，不再贴死屏幕边缘
- 小屏下仍回退为贴边的普通分栏样式，避免挤压内容

### 10. README 重写并补充 Harness 语境

- 已重写根目录 `README.md`
- 新增了项目简介、核心功能、技术栈、环境变量、运行方式、脚本说明、目录结构、数据存储说明与产品边界
- README 已补充强调：这是一个受 `AGENTS.md`、`docs/PRODUCT.md`、`docs/ARCHITECTURE.md`、`session-handoff.md` 四份文档共同约束的 Harness 实践项目
- 本轮仅更新文档，未改动功能、状态逻辑、事件绑定与组件行为

## 已完成清单

- [x] 页面可正常运行
- [x] 看板可显示项目卡片
- [x] 可通过弹框表单新增项目
- [x] 可以拖拽卡片改变状态和顺序
- [x] 可以通过 Agent 面板新增、删除、修改项目
- [x] 可以从项目卡片直接删除项目
- [x] IndexedDB 能保存数据
- [x] 刷新页面后数据仍然存在
- [x] Agent 侧栏可以展开和收起
- [x] 相关文档已同步

## 最近涉及文件

- `components/project-board-app.tsx`
- `components/project-board-app.module.css`
- `components/board.tsx`
- `components/board.module.css`
- `components/agent-panel.tsx`
- `components/agent-panel.module.css`
- `components/agent-header.tsx`
- `components/agent-action-bar.tsx`
- `components/agent-bubble.tsx`
- `components/agent-input.tsx`
- `components/project-card.tsx`
- `components/project-card.module.css`
- `app/theme.css`
- `docs/PRODUCT.md`
- `docs/ARCHITECTURE.md`
- `README.md`

## 验证记录

本轮已验证：

- `pnpm lint`
- `pnpm build`

此前已验证：

- `/api/agent` 可返回 `create_project`
- `/api/agent` 可返回 `update_project_status`
- `/api/agent` 可返回 `update_project_tool`
- `/api/agent` 可返回 `delete_project`

## 仍建议手动点一遍

- 展开 / 收起 Agent 侧栏
- 新增项目后刷新页面
- 拖拽跨列后刷新页面
- 卡片直接删除后刷新页面
- Agent 面板新增 / 删除 / 改状态 / 改工具

## 下一步建议

如果继续迭代，优先顺序建议是：

1. 用浏览器做一轮真实交互验收
2. 给侧栏展开状态加本地持久化
3. 补一个删除确认层，避免误删
