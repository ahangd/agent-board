# UI Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把本地项目看板第一版的界面优化成更安静、专业、偏工作台的工具界面，同时保持现有功能不变。

**Architecture:** 以现有组件结构为基础，只调整页面壳层、看板区域、项目卡片、Agent 面板和通用表单控件的视觉系统。通过统一的颜色变量、边框、表面层级和紧凑排版，让左侧看板与右侧 Agent 面板形成一致的应用框架。

**Tech Stack:** Next.js, React, TypeScript, CSS Modules, 自定义 ui 组件封装

---

### Task 1: Refresh Global Visual Tokens

**Files:**
- Modify: `app/globals.css`
- Test: `pnpm lint`

- [ ] Step 1: 调整全局颜色、表面、边框、按钮、输入框、对话框和选择器样式，使其更像工作台而不是默认组件展示
- [ ] Step 2: 运行 `pnpm lint`

### Task 2: Refresh Main App Shell And Board Header

**Files:**
- Modify: `components/project-board-app.module.css`
- Modify: `components/board.module.css`
- Modify: `components/board.tsx`
- Test: `pnpm build`

- [ ] Step 1: 重做主页面壳层、左侧工作区和看板标题区的层级与留白
- [ ] Step 2: 优化列滚动区域和窄桌面下的标题区表现
- [ ] Step 3: 运行 `pnpm build`

### Task 3: Refresh Columns And Project Cards

**Files:**
- Modify: `components/board-column.module.css`
- Modify: `components/project-card.module.css`
- Modify: `components/project-card.tsx`
- Test: `pnpm lint`

- [ ] Step 1: 强化列头、数量、状态区分与空列样式
- [ ] Step 2: 优化卡片层级、元信息、拖拽把手和时间样式
- [ ] Step 3: 运行 `pnpm lint`

### Task 4: Refresh Agent Panel And Dialog

**Files:**
- Modify: `components/agent-panel.module.css`
- Modify: `components/agent-panel.tsx`
- Modify: `components/add-project-dialog.module.css`
- Test: `pnpm build`

- [ ] Step 1: 重做 Agent 面板头部、消息区、输入区和标签样式
- [ ] Step 2: 优化新增项目弹框的密度与视觉一致性
- [ ] Step 3: 运行 `pnpm build`

### Task 5: Verify And Sync Handoff

**Files:**
- Modify: `session-handoff.md`
- Test: `pnpm test`
- Test: `pnpm lint`
- Test: `pnpm build`

- [ ] Step 1: 运行 `pnpm test`
- [ ] Step 2: 运行 `pnpm lint`
- [ ] Step 3: 运行 `pnpm build`
- [ ] Step 4: 更新 `session-handoff.md` 记录本轮 UI 优化

