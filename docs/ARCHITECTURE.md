# ARCHITECTURE.md

## 技术栈

本项目使用：

- Next.js
- React
- TypeScript
- shadcn/ui
- IndexedDB
- dnd-kit
- OpenRouter API

## 应用性质

这是一个本地优先的前端应用：

- 项目数据保存在浏览器 IndexedDB 中
- 不引入后端数据库
- Agent 不直接操作数据库，只返回结构化动作

## 主题与设计 Token

全局设计 token 放在：

- `app/theme.css`
- `app/globals.css`

其中：

- `app/theme.css` 负责颜色、字号、间距、圆角、阴影、布局尺寸和动效 token
- `app/globals.css` 负责基础控件、焦点样式和全局交互样式

## 页面布局

首页核心布局文件：

- `app/page.tsx`
- `components/project-board-app.tsx`

布局分为两栏：

1. 左侧项目看板主区域
2. 右侧 Agent 操作侧栏

默认展开时：

- Agent 侧栏宽度使用 `--agent-panel-width`，当前为 `380px`

收起时：

- Agent 侧栏宽度使用 `--agent-panel-collapsed-width`，当前为 `64px`
- 仍保留一个可点击的展开入口

侧栏展开/收起状态由 `ProjectBoardApp` 持有，并通过 props 传给 `AgentPanel`，这样收起时网格布局可以真实回收空间。

## 组件拆分

主要组件：

- `components/project-board-app.tsx`：页面状态协调、IndexedDB 读写、Agent 动作落地
- `components/board.tsx`：看板容器与拖拽上下文
- `components/board-column.tsx`：单个状态列
- `components/project-card.tsx`：项目卡片
- `components/add-project-dialog.tsx`：新增项目弹框
- `components/agent-panel.tsx`：右侧 Agent 面板容器

Agent 面板拆分子组件：

- `components/agent-header.tsx`
- `components/agent-action-bar.tsx`
- `components/agent-bubble.tsx`
- `components/agent-input.tsx`

## 数据模型

类型定义位于：

- `types/project.ts`

`Project` 字段：

- `id`
- `name`
- `tool`
- `status`
- `order`
- `createdAt`
- `updatedAt`

`tool` 枚举值：

- `codex`
- `claude_code`
- `cursor`

`status` 枚举值：

- `planning`
- `in_progress`
- `blocked`
- `done`

## 本地数据存储

IndexedDB 相关逻辑位于：

- `lib/indexeddb.ts`
- `lib/project-store.ts`

职责划分：

- `lib/indexeddb.ts`：打开数据库、创建对象仓库、处理版本升级
- `lib/project-store.ts`：获取、新增、删除、批量保存项目

数据库名：

- `local-project-board`

对象仓库名：

- `projects`

## 看板操作逻辑

看板排序与状态变更逻辑位于：

- `lib/project-operations.ts`

包含：

- 同列排序
- 跨列移动
- 删除后的顺序归一化
- 状态更新
- 工具更新

## 拖拽方案

本项目使用 `dnd-kit` 实现拖拽。

需要支持：

1. 同列内调整顺序
2. 跨列移动并修改状态
3. 键盘拖拽和基础无障碍支持

拖拽完成后更新：

- `status`
- `order`
- `updatedAt`

并写回 IndexedDB。

## Agent API

Agent 接口位于：

- `app/api/agent/route.ts`

OpenRouter 相关封装：

- `lib/openrouter.ts`
- `lib/agent-parser.ts`

若未配置 `OPENROUTER_API_KEY`，服务端会回退到本地规则解析，但仍返回相同结构的动作结果。

## Agent 返回结构

Agent 不直接写本地数据。

它只返回结构化动作，由前端解释执行。支持的动作：

- `create_project`
- `delete_project`
- `update_project_status`
- `update_project_tool`
- `answer_only`
- `ask_followup`

## 重要边界

- 不引入 Prisma、SQLite、PostgreSQL、Supabase、Firebase
- 不引入登录、云同步、团队协作
- 不接真实 GitHub API
- Agent 必须在意图明确时才改数据
- 删除多同名项目时必须追问
- 刷新后状态和顺序必须保留
