"use client";

import type { FormEvent, KeyboardEvent } from "react";
import { useMemo, useState } from "react";
import { PanelRightClose, PanelRightOpen } from "lucide-react";

import { AgentActionBar } from "@/components/agent-action-bar";
import { AgentBubble } from "@/components/agent-bubble";
import { AgentHeader } from "@/components/agent-header";
import { AgentInput } from "@/components/agent-input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { AgentAction, Project } from "@/types/project";

import styles from "./agent-panel.module.css";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
};

type AgentPanelProps = {
  projects: Project[];
  onAction: (action: AgentAction) => Promise<string>;
  draftValue: string;
  onDraftValueChange: (value: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
};

const STARTER_MESSAGES: ChatMessage[] = [
  {
    id: "intro",
    role: "assistant",
    content:
      "可以直接告诉我：新增项目、删除项目、把某个项目改成进行中，或者把工具换成 Claude Code。",
  },
];

const QUICK_ACTIONS = {
  create: "帮我新增一个项目，名称是 ，工具用 Codex，状态是规划中。",
  update: "把 这个项目改成进行中，并把工具改成 Cursor。",
  delete: "删除 这个项目。",
  template: "帮我整理一下当前项目板的状态，并告诉我下一步应该先推进什么。",
  shortcut: "有哪些自然语言指令可以直接操作项目？",
} as const;

export function AgentPanel({
  projects,
  onAction,
  draftValue,
  onDraftValueChange,
  collapsed,
  onToggleCollapse,
}: AgentPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(STARTER_MESSAGES);
  const [submitting, setSubmitting] = useState(false);

  const projectSummary = useMemo(
    () =>
      projects.length === 0
        ? "当前还没有项目，新增后我就可以继续帮你改状态和工具。"
        : `当前有 ${projects.length} 个项目，我会结合看板内容判断是否需要追问。`,
    [projects.length],
  );

  function applyPromptTemplate(template: string) {
    onDraftValueChange(draftValue.trim() ? `${draftValue}\n${template}` : template);
  }

  function replacePromptTemplate(template: string) {
    onDraftValueChange(template);
  }

  async function submitMessage(message: string) {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
    };

    setMessages((current) => [...current, userMessage]);
    onDraftValueChange("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, projects }),
      });
      if (!response.ok) {
        throw new Error(`Agent request failed with ${response.status}`);
      }

      const action = (await response.json()) as AgentAction;
      const finalReply = await onAction(action);

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: finalReply,
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Agent 这次断了一下，数据没有改动。你可以再发一次。",
        },
      ]);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draftValue.trim();
    if (!message || submitting) {
      return;
    }

    await submitMessage(message);
  }

  async function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      const message = draftValue.trim();
      if (!message || submitting) {
        return;
      }

      await submitMessage(message);
    }
  }

  if (collapsed) {
    return (
      <aside className={cn(styles.panel, styles.collapsedPanel)} aria-label="Agent 操作侧栏（已收起）">
        <div className={styles.collapsedInner}>
          <button
            type="button"
            className={styles.collapseButton}
            onClick={onToggleCollapse}
            aria-label="展开 Agent 侧栏"
            title="展开 Agent 侧栏"
          >
            <PanelRightOpen size={16} />
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className={styles.panel} aria-label="Agent 操作侧栏">
      <header className={styles.header}>
        <div className={styles.headerTopRow}>
          <AgentHeader summary={projectSummary} />
          <button
            type="button"
            className={styles.collapseButton}
            onClick={onToggleCollapse}
            aria-label="收起 Agent 侧栏"
            title="收起 Agent 侧栏"
          >
            <PanelRightClose size={16} />
          </button>
        </div>
        <AgentActionBar
          onCreate={() => applyPromptTemplate(QUICK_ACTIONS.create)}
          onUpdate={() => applyPromptTemplate(QUICK_ACTIONS.update)}
          onDelete={() => applyPromptTemplate(QUICK_ACTIONS.delete)}
        />
      </header>

      <section className={styles.threadShell}>
        <ScrollArea className={styles.messages}>
          <div className={styles.messageList} role="log" aria-live="polite" aria-relevant="additions text">
            {messages.map((message) => (
              <AgentBubble key={message.id} role={message.role} content={message.content} />
            ))}
          </div>
        </ScrollArea>
        <AgentInput
          value={draftValue}
          submitting={submitting}
          onChange={onDraftValueChange}
          onSubmit={handleSubmit}
          onKeyDown={handleKeyDown}
          onTemplateClick={() => replacePromptTemplate(QUICK_ACTIONS.template)}
          onShortcutClick={() => replacePromptTemplate(QUICK_ACTIONS.shortcut)}
        />
      </section>
    </aside>
  );
}
