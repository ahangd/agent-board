export const PROJECT_STATUSES = [
  "planning",
  "in_progress",
  "blocked",
  "done",
] as const;

export const PROJECT_TOOLS = ["codex", "claude_code", "cursor"] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type ProjectTool = (typeof PROJECT_TOOLS)[number];

export type Project = {
  id: string;
  name: string;
  tool: ProjectTool;
  status: ProjectStatus;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: "规划中",
  in_progress: "进行中",
  blocked: "阻塞中",
  done: "已完成",
};

export const TOOL_LABELS: Record<ProjectTool, string> = {
  codex: "Codex",
  claude_code: "Claude Code",
  cursor: "Cursor",
};

export type AgentAction =
  | {
      type: "create_project";
      reply: string;
      project: {
        name: string;
        tool: ProjectTool;
        status: ProjectStatus;
      };
    }
  | {
      type: "delete_project";
      reply: string;
      targetName: string;
    }
  | {
      type: "update_project_status";
      reply: string;
      targetName: string;
      status: ProjectStatus;
    }
  | {
      type: "update_project_tool";
      reply: string;
      targetName: string;
      tool: ProjectTool;
    }
  | {
      type: "answer_only";
      reply: string;
    }
  | {
      type: "ask_followup";
      reply: string;
    };

export type AgentRequestPayload = {
  message: string;
  projects: Project[];
};
