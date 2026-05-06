import type { AgentAction, Project, ProjectStatus, ProjectTool } from "@/types/project";

const TOOL_SYNONYMS: Array<[ProjectTool, string[]]> = [
  ["codex", ["codex"]],
  ["claude_code", ["claude code", "claude", "claudecode"]],
  ["cursor", ["cursor"]],
];

const STATUS_SYNONYMS: Array<[ProjectStatus, string[]]> = [
  ["planning", ["规划中", "计划中", "待开始", "planning"]],
  ["in_progress", ["进行中", "开发中", "处理中", "在做", "in progress", "in_progress"]],
  ["blocked", ["阻塞中", "卡住了", "被阻塞", "blocked"]],
  ["done", ["已完成", "完成了", "完成", "done"]],
];

function detectTool(message: string): ProjectTool | null {
  const normalized = message.toLowerCase();
  for (const [tool, keywords] of TOOL_SYNONYMS) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return tool;
    }
  }
  return null;
}

function detectStatus(message: string): ProjectStatus | null {
  const normalized = message.toLowerCase();
  for (const [status, keywords] of STATUS_SYNONYMS) {
    if (keywords.some((keyword) => normalized.includes(keyword.toLowerCase()))) {
      return status;
    }
  }
  return null;
}

function extractName(message: string): string | null {
  const quoted = message.match(/[“"](.*?)[”"]/);
  if (quoted?.[1]) {
    return quoted[1].trim();
  }

  const patterns = [
    /叫\s*(.+?)(?:，|,|。|；|;|工具|状态|$)/,
    /把\s*(.+?)\s*(改成|标记为|的工具改成|删掉|删除)/,
    /删除\s*(.+?)(?:这个项目)?(?:。|！|!|$)/,
    /新增(?:一个)?项目[，,]?\s*(.+?)(?:，|,|。|；|;|工具|状态|$)/,
  ];

  for (const pattern of patterns) {
    const matched = message.match(pattern);
    if (matched?.[1]) {
      return matched[1].trim();
    }
  }

  return null;
}

function findExactMatches(projects: Project[], targetName: string) {
  const normalized = targetName.trim().toLowerCase();
  return projects.filter((project) => project.name.trim().toLowerCase() === normalized);
}

export function parseAgentAction(message: string, projects: Project[]): AgentAction {
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();
  const name = extractName(trimmed);
  const tool = detectTool(trimmed);
  const status = detectStatus(trimmed);

  if (!trimmed) {
    return {
      type: "ask_followup",
      reply: "你想让我对项目看板做什么？可以直接说新增、删除或修改状态。",
    };
  }

  if (/(新增|创建|加一个|添加)/.test(trimmed)) {
    if (!name || !tool || !status) {
      return {
        type: "ask_followup",
        reply: "新增项目还差一点信息。请告诉我项目名称、使用工具和当前状态。",
      };
    }

    return {
      type: "create_project",
      reply: `收到，我会新增项目「${name}」，工具为 ${tool === "claude_code" ? "Claude Code" : tool === "codex" ? "Codex" : "Cursor"}，状态为 ${
        status === "planning"
          ? "规划中"
          : status === "in_progress"
            ? "进行中"
            : status === "blocked"
              ? "阻塞中"
              : "已完成"
      }。`,
      project: { name, tool, status },
    };
  }

  if (/(删除|删掉|移除)/.test(trimmed)) {
    if (!name) {
      return { type: "ask_followup", reply: "你想删除哪个项目？请给我项目名称。" };
    }

    const matches = findExactMatches(projects, name);
    if (matches.length === 0) {
      return {
        type: "ask_followup",
        reply: `我没找到名为「${name}」的项目。要不要我帮你新建一个？`,
      };
    }
    if (matches.length > 1) {
      return {
        type: "ask_followup",
        reply: `看板里有多个「${name}」项目。请你补充更准确的名称后我再删除。`,
      };
    }

    return {
      type: "delete_project",
      reply: `好，我会删除项目「${name}」。`,
      targetName: name,
    };
  }

  if (/(工具|tool)/i.test(trimmed) && /(改成|换成|改为)/.test(trimmed)) {
    if (!name || !tool) {
      return {
        type: "ask_followup",
        reply: "修改工具时，我需要项目名称和目标工具。",
      };
    }

    return {
      type: "update_project_tool",
      reply: `好的，我会把「${name}」的工具改为 ${tool === "claude_code" ? "Claude Code" : tool === "codex" ? "Codex" : "Cursor"}。`,
      targetName: name,
      tool,
    };
  }

  if (/(改成|标记为|改为)/.test(trimmed) && status) {
    if (!name) {
      return {
        type: "ask_followup",
        reply: "修改状态时，我需要知道是哪个项目。",
      };
    }

    return {
      type: "update_project_status",
      reply: `收到，我会把「${name}」改为${
        status === "planning"
          ? "规划中"
          : status === "in_progress"
            ? "进行中"
            : status === "blocked"
              ? "阻塞中"
              : "已完成"
      }。`,
      targetName: name,
      status,
    };
  }

  if (
    /(有哪些|多少|项目情况|看板情况|列表)/.test(trimmed) ||
    /^当前/.test(trimmed) ||
    lower.endsWith("?") ||
    lower.endsWith("？")
  ) {
    return {
      type: "answer_only",
      reply:
        projects.length === 0
          ? "现在看板还是空的。你可以让我新增一个项目，或者点左侧按钮手动创建。"
          : `当前共有 ${projects.length} 个项目。你也可以继续让我新增、删除，或者调整某个项目的状态和工具。`,
    };
  }

  return {
    type: "ask_followup",
    reply: "我目前支持新增项目、删除项目、修改项目状态和修改项目工具。你可以直接说具体操作。",
  };
}
