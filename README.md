# 本地项目看板

这是一个基于 Harness 文档约束完成的本地项目看板实践项目，不是随意发挥的 demo，而是按文档定义的产品范围、架构边界、交互方式和交付流程来实现的第一版应用。

项目以 4 份 Harness 文档为准绳：

- `AGENTS.md`
- `docs/PRODUCT.md`
- `docs/ARCHITECTURE.md`
- `session-handoff.md`

在这套约束下，应用保持本地优先、范围克制、前端单体、可持续交接。左侧是 4 列项目看板，右侧是 Agent 操作侧栏；你既可以手动新增和拖拽项目，也可以直接用自然语言让 Agent 帮你新增、删除或修改项目。

## 文档约束说明

这个项目不是“先写代码再补文档”，而是把文档当作开发约束本身：

- `AGENTS.md`：规定每次修改前必须阅读产品文档、架构文档和交接文档，并要求每轮开发结束后同步更新 `session-handoff.md`
- `docs/PRODUCT.md`：定义产品目标、功能边界、Agent 能力范围和不做什么
- `docs/ARCHITECTURE.md`：定义技术栈、数据流、组件分层、本地存储方式和 Agent 接口边界
- `session-handoff.md`：记录当前实现状态、最近变更、验证方式和下一步建议，保证后续可接手

因此，这个仓库既是一个本地项目看板应用，也是一次 Harness 工作流的实践运用。

## 核心能力

- 四列看板：`规划中`、`进行中`、`阻塞中`、`已完成`
- 项目卡片展示：项目名称、所用工具、更新时间、状态标识
- 弹框新增项目
- 拖拽调整项目顺序，并支持跨列改状态
- 右侧 Agent 面板支持自然语言操作项目
- IndexedDB 本地持久化，刷新页面后数据仍然保留
- Agent 侧栏支持展开 / 收起

## 支持的 Agent 操作

当前版本支持以下几类动作：

- 新增项目
- 删除项目
- 修改项目状态
- 修改项目使用工具
- 仅回答问题，不修改数据

示例：

- `新增一个项目叫论文修改，工具用 Codex，状态是规划中`
- `把论文修改改成进行中`
- `把论文修改的工具改成 Claude Code`
- `删除论文修改`

## 技术栈

- Next.js 16
- React 19
- TypeScript
- shadcn/ui（项目内封装的基础 UI 组件）
- dnd-kit
- IndexedDB
- OpenRouter API

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

在项目根目录创建 `.env.local`：

```bash
OPENROUTER_API_KEY=your_api_key
OPENROUTER_MODEL=google/gemini-3-pro-preview
```

说明：

- `OPENROUTER_API_KEY` 可选；未配置时，Agent 接口会回退到本地规则解析
- `OPENROUTER_MODEL` 可选；不填时使用项目内默认模型

### 3. 启动开发环境

```bash
pnpm dev
```

然后打开 [http://localhost:3000](http://localhost:3000/)。

## 常用脚本

```bash
pnpm dev
pnpm build
pnpm lint
pnpm test
```

含义：

- `pnpm dev`：启动本地开发服务器
- `pnpm build`：构建生产版本
- `pnpm lint`：运行 ESLint
- `pnpm test`：运行 Agent 规则解析测试

## 数据存储说明

- 所有项目数据存储在浏览器本地 `IndexedDB`
- 数据库名：`local-project-board`
- 对象仓库名：`projects`
- 本项目不接入后端数据库
- 本项目不做云同步，数据默认只保存在当前浏览器环境

## 目录结构

```text
app/
  api/agent/route.ts        Agent 接口
  globals.css               全局样式
  theme.css                 design token
  page.tsx                  首页入口

components/
  project-board-app.tsx     页面状态与主编排
  board.tsx                 看板容器
  board-column.tsx          单列看板
  project-card.tsx          项目卡片
  add-project-dialog.tsx    新增项目弹框
  agent-panel.tsx           Agent 面板容器
  agent-header.tsx          Agent 头部
  agent-action-bar.tsx      Agent 快捷操作
  agent-bubble.tsx          对话气泡
  agent-input.tsx           Agent 输入区

lib/
  indexeddb.ts              IndexedDB 初始化
  project-store.ts          项目读写
  project-operations.ts     排序 / 状态变更逻辑
  agent-parser.ts           本地规则解析
  openrouter.ts             OpenRouter 调用封装

types/
  project.ts                项目类型定义
```

## 当前产品边界

当前版本刻意保持轻量，不包含以下能力：

- 登录
- 云同步
- 团队协作
- 真实 GitHub API 集成
- 后端数据库
- 项目详情页
- 复杂筛选与多工作区

## 开发约束

根据项目文档，当前实现遵循这些原则：

- 每次改动前先阅读 `docs/PRODUCT.md`、`docs/ARCHITECTURE.md`、`session-handoff.md`
- 每轮开发结束后必须更新 `session-handoff.md`
- 面向用户的界面文案优先使用中文
- 本地数据只使用 IndexedDB
- 不额外引入后端数据库
- Agent 只返回结构化动作，由前端负责真正写入本地数据

## 为什么这是 Harness 实践

如果你是把这个项目当成 Harness 用法参考来看，核心点在这里：

- 不是只给一个需求，然后自由开发，而是严格受 4 份文档约束
- 用户新需求如果和文档冲突，以用户最新明确需求为准，但需要同步更新对应文档
- 产品、架构、会话交接三类文档始终跟代码一起演进
- 最终交付的不只是页面效果，还包括可验证、可接手、可继续迭代的项目上下文

## 验收基线

满足以下条件时，可认为第一版可用：

- 页面可以正常运行
- 看板能显示项目卡片
- 可以通过弹框表单新增项目
- 可以拖拽卡片改变状态和顺序
- 可以通过 Agent 面板新增、删除、修改项目
- IndexedDB 能保存数据
- 刷新页面后数据仍然存在

## 补充说明

- 如果你主要在本地使用，这个项目开箱即用
- 如果要体验更自然的 Agent 回复，建议配置 `OPENROUTER_API_KEY`
- 如果只想验证交互流程，不配置 API Key 也可以正常使用基础命令解析
