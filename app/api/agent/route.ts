import { NextResponse } from "next/server";

import { resolveAgentAction } from "@/lib/openrouter";
import type { AgentRequestPayload } from "@/types/project";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AgentRequestPayload;
    const action = await resolveAgentAction(body.message, body.projects);
    return NextResponse.json(action);
  } catch {
    return NextResponse.json(
      {
        type: "ask_followup",
        reply: "Agent 面板这次没有读懂你的输入。你可以换个说法再试试。",
      },
      { status: 200 },
    );
  }
}
