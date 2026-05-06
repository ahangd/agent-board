"use client";

import { CornerDownLeft, Sparkles, TerminalSquare } from "lucide-react";
import type { FormEvent, KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import styles from "./agent-panel.module.css";

type AgentInputProps = {
  value: string;
  submitting: boolean;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => Promise<void>;
  onTemplateClick: () => void;
  onShortcutClick: () => void;
};

export function AgentInput({
  value,
  submitting,
  onChange,
  onSubmit,
  onKeyDown,
  onTemplateClick,
  onShortcutClick,
}: AgentInputProps) {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <Textarea
        className={styles.textarea}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="告诉 Agent 你要做什么…"
        rows={5}
      />
      <div className={styles.toolbar}>
        <div className={styles.toolGroup}>
          <button
            type="button"
            className={styles.toolIcon}
            onClick={onTemplateClick}
            data-tooltip="切换模板"
            aria-label="切换模板"
          >
            <Sparkles size={14} />
          </button>
          <button
            type="button"
            className={styles.toolIcon}
            onClick={onShortcutClick}
            data-tooltip="快捷指令"
            aria-label="快捷指令"
          >
            <TerminalSquare size={14} />
          </button>
        </div>
        <div className={styles.composerFooter}>
          <p className={styles.composerHint}>⌘ + ↵ 发送</p>
          <Button className={styles.submit} type="submit" disabled={!value.trim() || submitting}>
            <CornerDownLeft size={14} />
            {submitting ? "处理中..." : "发送"}
          </Button>
        </div>
      </div>
    </form>
  );
}
