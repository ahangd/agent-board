"use client";

import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { FolderKanban, Plus } from "lucide-react";

import { BoardColumn } from "@/components/board-column";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { reorderProjectsWithinBoard } from "@/lib/project-operations";
import { PROJECT_STATUSES, type Project, type ProjectStatus } from "@/types/project";

import styles from "./board.module.css";

type BoardProps = {
  projects: Project[];
  onAddClick: () => void;
  onTryExample: () => void;
  onDeleteProject: (projectId: string) => Promise<void>;
  onProjectsReordered: (projects: Project[]) => Promise<void>;
};

function sortByOrder(projects: Project[]) {
  return [...projects].sort((left, right) => left.order - right.order);
}

export function Board({
  projects,
  onAddClick,
  onTryExample,
  onDeleteProject,
  onProjectsReordered,
}: BoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const projectMap = new Map(projects.map((project) => [project.id, project]));
  const grouped = Object.fromEntries(
    PROJECT_STATUSES.map((status) => [
      status,
      sortByOrder(projects.filter((project) => project.status === status)),
    ]),
  ) as Record<ProjectStatus, Project[]>;
  const isBoardEmpty = projects.length === 0;

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    const activeProject = projectMap.get(String(active.id));
    if (!activeProject) {
      return;
    }

    const overId = String(over.id);
    const overProject = projectMap.get(overId);
    const destinationStatus = overProject
      ? overProject.status
      : (overId.replace("column:", "") as ProjectStatus);

    const sourceItems = [...grouped[activeProject.status]];
    const destinationItems =
      activeProject.status === destinationStatus ? sourceItems : [...grouped[destinationStatus]];

    const sourceIndex = sourceItems.findIndex((project) => project.id === activeProject.id);
    const destinationIndex = overProject
      ? destinationItems.findIndex((project) => project.id === overProject.id)
      : destinationItems.length;

    if (sourceIndex === -1 || destinationIndex === -1) {
      return;
    }

    const nextProjects = reorderProjectsWithinBoard({
      projects,
      activeProjectId: activeProject.id,
      destinationStatus,
      destinationIndex,
    });

    await onProjectsReordered(nextProjects);
  }

  return (
    <section className={styles.board}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.brandRow}>
            <div className={styles.brandIcon}>
              <FolderKanban size={16} />
            </div>
            <span className={styles.brandLabel}>项目看板</span>
          </div>
          <h1 className={styles.title}>把并行开发的项目放在一张板里</h1>
          <p className={styles.subtitle}>拖拽状态、记录工具，用右侧 Agent 侧栏直接改数据。</p>
          <div
            className={cn(styles.emptyGuide, !isBoardEmpty && styles.emptyGuideHidden)}
            data-visible={isBoardEmpty ? "when-all-empty" : "hidden"}
          >
            <div className={styles.emptyGuideLead}>
              <span className={styles.emptyGuideIcon} aria-hidden="true">
                <FolderKanban size={20} />
              </span>
              <p className={styles.emptyGuideText}>
                从右侧 Agent 输入：新增「<strong>论文修改</strong>」
              </p>
            </div>
            <Button className={styles.emptyGuideButton} variant="ghost" onClick={onTryExample}>
              试试这个
            </Button>
          </div>
        </div>
        <Button
          className={styles.addButton}
          variant="ghost"
          onClick={onAddClick}
          aria-label="新增项目"
          title="新增项目"
        >
          <Plus size={14} />
          <span className={styles.addButtonLabel}>新增项目</span>
        </Button>
      </header>

      <ScrollArea className={styles.columnsWrap}>
        <div className={styles.columnsArea}>
          <div className={styles.columns}>
            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
              {PROJECT_STATUSES.map((status) => (
                <BoardColumn
                  key={status}
                  status={status}
                  projects={grouped[status]}
                  onAddClick={onAddClick}
                  onDeleteProject={onDeleteProject}
                />
              ))}
            </DndContext>
          </div>
        </div>
      </ScrollArea>
    </section>
  );
}
