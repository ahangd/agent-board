"use client";

import { Card } from "@/components/ui/card";

import styles from "./agent-panel.module.css";

type AgentBubbleProps = {
  role: "assistant" | "user";
  content: string;
};

export function AgentBubble({ role, content }: AgentBubbleProps) {
  const isAssistant = role === "assistant";

  return (
    <div className={isAssistant ? styles.assistantRow : styles.userRow}>
      {isAssistant ? <div className={styles.avatarAssistant}>A</div> : null}
      <div className={styles.messageBody}>
        <span className={styles.messageMeta}>{isAssistant ? "Agent" : "你"}</span>
        <Card className={isAssistant ? styles.assistant : styles.user}>
          <p>{content}</p>
        </Card>
      </div>
    </div>
  );
}
