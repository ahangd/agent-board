import assert from "node:assert/strict";

import { parseAgentAction } from "../lib/agent-parser.ts";
import {
  normalizeProjectOrders,
  removeProject,
  reorderProjectsWithinBoard,
  updateProjectStatus,
  updateProjectTool,
} from "../lib/project-operations.ts";
import type { Project } from "../types/project.ts";

const existingProjects: Project[] = [
  {
    id: "1",
    name: "AI 简历生成器",
    tool: "codex",
    status: "planning",
    order: 0,
    createdAt: "2026-05-06T09:00:00.000Z",
    updatedAt: "2026-05-06T09:00:00.000Z",
  },
];

function run() {
  const createAction = parseAgentAction(
    "帮我新增一个项目，叫 AI 简历生成器，工具用 Codex，状态是规划中。",
    [],
  );
  assert.equal(createAction.type, "create_project");
  if (createAction.type === "create_project") {
    assert.equal(createAction.project.name, "AI 简历生成器");
    assert.equal(createAction.project.tool, "codex");
    assert.equal(createAction.project.status, "planning");
  }

  const statusAction = parseAgentAction(
    "把 AI 简历生成器改成进行中",
    existingProjects,
  );
  assert.equal(statusAction.type, "update_project_status");
  if (statusAction.type === "update_project_status") {
    assert.equal(statusAction.targetName, "AI 简历生成器");
    assert.equal(statusAction.status, "in_progress");
  }

  const toolAction = parseAgentAction(
    "把 AI 简历生成器的工具改成 Claude Code",
    existingProjects,
  );
  assert.equal(toolAction.type, "update_project_tool");
  if (toolAction.type === "update_project_tool") {
    assert.equal(toolAction.targetName, "AI 简历生成器");
    assert.equal(toolAction.tool, "claude_code");
  }

  const deleteAction = parseAgentAction(
    "删除 AI 简历生成器这个项目",
    existingProjects,
  );
  assert.equal(deleteAction.type, "delete_project");
  if (deleteAction.type === "delete_project") {
    assert.equal(deleteAction.targetName, "AI 简历生成器");
  }

  const reorderedSameColumn = reorderProjectsWithinBoard({
    projects: [
      existingProjects[0],
      {
        ...existingProjects[0],
        id: "2",
        name: "知识库网站",
        order: 1,
      },
    ],
    activeProjectId: "2",
    destinationStatus: "planning",
    destinationIndex: 0,
    now: "2026-05-06T10:00:00.000Z",
  });
  assert.deepEqual(
    [...reorderedSameColumn]
      .sort((left, right) => left.order - right.order)
      .map((project) => ({
        id: project.id,
        order: project.order,
        updatedAt: project.updatedAt,
      })),
    [
      { id: "2", order: 0, updatedAt: "2026-05-06T10:00:00.000Z" },
      { id: "1", order: 1, updatedAt: "2026-05-06T09:00:00.000Z" },
    ],
  );

  const statusUpdated = updateProjectStatus({
    projects: [
      existingProjects[0],
      {
        ...existingProjects[0],
        id: "2",
        name: "知识库网站",
        status: "planning",
        order: 1,
      },
      {
        ...existingProjects[0],
        id: "3",
        name: "Chrome 插件项目",
        status: "in_progress",
        order: 0,
      },
    ],
    targetProjectId: "1",
    status: "in_progress",
    now: "2026-05-06T11:00:00.000Z",
  });
  assert.deepEqual(
    [...statusUpdated]
      .sort((left, right) =>
        left.status === right.status
          ? left.order - right.order
          : left.status.localeCompare(right.status),
      )
      .map((project) => ({
        id: project.id,
        status: project.status,
        order: project.order,
      })),
    [
      { id: "3", status: "in_progress", order: 0 },
      { id: "1", status: "in_progress", order: 1 },
      { id: "2", status: "planning", order: 0 },
    ],
  );

  const deleted = removeProject({
    projects: [
      existingProjects[0],
      {
        ...existingProjects[0],
        id: "2",
        name: "知识库网站",
        order: 1,
      },
      {
        ...existingProjects[0],
        id: "3",
        name: "Chrome 插件项目",
        order: 2,
      },
    ],
    targetProjectId: "2",
  });
  assert.deepEqual(
    [...deleted]
      .sort((left, right) => left.order - right.order)
      .map((project) => ({ id: project.id, order: project.order })),
    [
      { id: "1", order: 0 },
      { id: "3", order: 1 },
    ],
  );

  const toolUpdated = updateProjectTool({
    projects: existingProjects,
    targetProjectId: "1",
    tool: "claude_code",
    now: "2026-05-06T12:00:00.000Z",
  });
  assert.equal(toolUpdated[0].tool, "claude_code");
  assert.equal(toolUpdated[0].updatedAt, "2026-05-06T12:00:00.000Z");

  const normalized = normalizeProjectOrders([
    { ...existingProjects[0], id: "4", order: 4 },
    { ...existingProjects[0], id: "5", order: 7 },
  ]);
  assert.deepEqual(
    [...normalized].sort((left, right) => left.order - right.order).map((project) => project.order),
    [0, 1],
  );

  console.log("agent parser checks passed");
}

run();
