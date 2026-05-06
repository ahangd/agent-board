"use client";

import { Bot } from "lucide-react";

import styles from "./agent-panel.module.css";

type AgentHeaderProps = {
  summary: string;
};

export function AgentHeader({ summary }: AgentHeaderProps) {
  return (
    <div className={styles.heading}>
      <div className={styles.headingTitleRow}>
        <span className={styles.headingIcon} aria-hidden="true">
          <Bot size={16} />
        </span>
        <h2 className={styles.title}>Agent 操作侧栏</h2>
      </div>
      <p className={styles.subtitle}>{summary}</p>
    </div>
  );
}
