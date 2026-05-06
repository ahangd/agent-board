import type { AgentAction, Project } from "@/types/project";
import { parseAgentAction } from "@/lib/agent-parser";

type OpenRouterChoice = {
  message?: {
    content?: string;
  };
};

type OpenRouterResponse = {
  choices?: OpenRouterChoice[];
};

function buildPrompt(message: string, projects: Project[]) {
  return [
    "你是本地项目看板的 Agent。",
    "你的任务是根据用户输入，返回 JSON 格式的结构化操作。",
    "可返回的 type 只有：create_project、delete_project、update_project_status、update_project_tool、answer_only、ask_followup。",
    "如果用户只是提问，返回 answer_only；如果信息不足，返回 ask_followup。",
    "如果用户要求删除或修改一个不存在的项目，返回 ask_followup。",
    "如果存在多个同名项目需要删除，也返回 ask_followup。",
    "只能返回 JSON，不要返回 Markdown。",
    `当前项目列表：${JSON.stringify(projects)}`,
    `用户消息：${message}`,
    '返回格式示例：{"type":"create_project","reply":"...","project":{"name":"AI 简历生成器","tool":"codex","status":"planning"}}',
  ].join("\n");
}

function sanitizeAction(payload: unknown, fallbackMessage: string, projects: Project[]): AgentAction {
  if (!payload || typeof payload !== "object" || !("type" in payload)) {
    return parseAgentAction(fallbackMessage, projects);
  }

  const candidate = payload as Partial<AgentAction> & Record<string, unknown>;
  if (typeof candidate.reply !== "string") {
    return parseAgentAction(fallbackMessage, projects);
  }

  switch (candidate.type) {
    case "create_project":
      if (
        candidate.project &&
        typeof candidate.project === "object" &&
        typeof (candidate.project as Record<string, unknown>).name === "string" &&
        typeof (candidate.project as Record<string, unknown>).tool === "string" &&
        typeof (candidate.project as Record<string, unknown>).status === "string"
      ) {
        return candidate as AgentAction;
      }
      break;
    case "delete_project":
      if (typeof candidate.targetName === "string") {
        return candidate as AgentAction;
      }
      break;
    case "update_project_status":
      if (typeof candidate.targetName === "string" && typeof candidate.status === "string") {
        return candidate as AgentAction;
      }
      break;
    case "update_project_tool":
      if (typeof candidate.targetName === "string" && typeof candidate.tool === "string") {
        return candidate as AgentAction;
      }
      break;
    case "answer_only":
    case "ask_followup":
      return candidate as AgentAction;
    default:
      break;
  }

  return parseAgentAction(fallbackMessage, projects);
}

export async function resolveAgentAction(
  message: string,
  projects: Project[],
): Promise<AgentAction> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || "google/gemini-3-pro-preview";

  if (!apiKey) {
    return parseAgentAction(message, projects);
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: buildPrompt(message, projects) }],
        response_format: { type: "json_object" },
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        type: "ask_followup",
        reply: "Agent 服务暂时没连上。我先没改数据，你可以稍后再试一次。",
      };
    }

    const data = (await response.json()) as OpenRouterResponse;
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      return parseAgentAction(message, projects);
    }

    return sanitizeAction(JSON.parse(content), message, projects);
  } catch {
    return parseAgentAction(message, projects);
  }
}
