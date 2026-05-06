"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Bot, Code2, GripVertical, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";
import { moveCardFocus } from "@/lib/board-keyboard";
import { cn } from "@/lib/utils";
import { type Project, type ProjectStatus, type ProjectTool } from "@/types/project";

import styles from "./project-card.module.css";

type ProjectCardProps = {
  project: Project;
  status: ProjectStatus;
  index: number;
  onDelete: (projectId: string) => Promise<void>;
};

const TOOL_META: Record<ProjectTool, { label: string; icon: typeof Bot; tone: string }> = {
  codex: { label: "Codex", icon: Bot, tone: styles.toolCodex },
  claude_code: { label: "Claude Code", icon: Sparkles, tone: styles.toolClaude },
  cursor: { label: "Cursor", icon: Code2, tone: styles.toolCursor },
};

const STATUS_TONE: Record<ProjectStatus, string> = {
  planning: styles.statusPlanning,
  in_progress: styles.statusProgress,
  blocked: styles.statusBlocked,
  done: styles.statusDone,
};

export function ProjectCard({ project, status, index, onDelete }: ProjectCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: project.id });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);

    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);

    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  const baseTransform = CSS.Transform.toString(transform);
  const dragTransform =
    isDragging && !prefersReducedMotion
      ? `${baseTransform ? `${baseTransform} ` : ""}scale(1.02) rotate(1deg)`
      : baseTransform;

  const tool = TOOL_META[project.tool];
  const ToolIcon = tool.icon;

  return (
    <Card
      ref={setNodeRef}
      className={cn(styles.card, STATUS_TONE[project.status], isDragging && styles.dragging)}
      style={{
        transform: dragTransform,
        transition,
      }}
    >
      <span className={styles.statusBar} />
      <div className={styles.body}>
        <div className={styles.topRow}>
          <h3 className={styles.title}>{project.name}</h3>
          <button
            type="button"
            className={styles.deleteButton}
            onClick={() => void onDelete(project.id)}
            aria-label={`删除项目 ${project.name}`}
            title="删除项目"
          >
            <Trash2 size={14} />
          </button>
        </div>
        <div className={cn(styles.toolChip, tool.tone)}>
          <ToolIcon size={12} />
          <span>{tool.label}</span>
        </div>
        <div className={styles.footer}>
          <p className={styles.time}>
            更新于
            {" "}
            {new Intl.DateTimeFormat("zh-CN", {
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(project.updatedAt))}
          </p>
          <button
            className={styles.handle}
            aria-label={`拖拽 ${project.name}`}
            data-board-handle="true"
            data-status={status}
            data-index={index}
            onKeyDownCapture={(event) => {
              if (isDragging) {
                return;
              }

              if (moveCardFocus(status, index, event.key)) {
                event.preventDefault();
                event.stopPropagation();
              }
            }}
            {...attributes}
            {...listeners}
          >
            <GripVertical size={15} />
          </button>
        </div>
      </div>
    </Card>
  );
}
