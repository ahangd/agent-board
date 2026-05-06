"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";

import { ProjectCard } from "@/components/project-card";
import { moveEmptyColumnFocus } from "@/lib/board-keyboard";
import { cn } from "@/lib/utils";
import { STATUS_LABELS, type Project, type ProjectStatus } from "@/types/project";

import styles from "./board-column.module.css";

type BoardColumnProps = {
  status: ProjectStatus;
  projects: Project[];
  onAddClick: () => void;
  onDeleteProject: (projectId: string) => Promise<void>;
};

const STATUS_CLASS_NAMES: Record<ProjectStatus, string> = {
  planning: styles.planning,
  in_progress: styles.inProgress,
  blocked: styles.blocked,
  done: styles.done,
};

export function BoardColumn({ status, projects, onAddClick, onDeleteProject }: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: `column:${status}` });
  const isEmpty = projects.length === 0;

  return (
    <section
      ref={setNodeRef}
      className={cn(styles.column, STATUS_CLASS_NAMES[status], isOver && styles.over)}
    >
      <header className={styles.header}>
        <div className={styles.statusRow}>
          <span className={styles.statusDot} />
          <h2 className={styles.title}>{STATUS_LABELS[status]}</h2>
        </div>
        <span className={cn(styles.countBadge, isEmpty && styles.countBadgeEmpty)}>
          {projects.length}
        </span>
      </header>
      <SortableContext
        items={projects.map((project) => project.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className={styles.list}>
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              status={status}
              index={index}
              onDelete={onDeleteProject}
            />
          ))}
          {isEmpty ? (
            <button
              type="button"
              className={styles.emptyAction}
              onClick={onAddClick}
              data-board-empty="true"
              data-status={status}
              onKeyDown={(event) => {
                if (moveEmptyColumnFocus(status, event.key)) {
                  event.preventDefault();
                }
              }}
            >
              <Plus size={14} />
              拖入或新增
            </button>
          ) : null}
        </div>
      </SortableContext>
    </section>
  );
}
