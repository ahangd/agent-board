"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import styles from "./agent-panel.module.css";

type AgentActionBarProps = {
  onCreate: () => void;
  onUpdate: () => void;
  onDelete: () => void;
};

export function AgentActionBar({ onCreate, onUpdate, onDelete }: AgentActionBarProps) {
  return (
    <div className={styles.actionGroup}>
      <Button variant="secondary" className={styles.actionButton} onClick={onCreate}>
        <Plus size={14} />
        新增
      </Button>
      <Button variant="ghost" className={styles.actionButton} onClick={onUpdate}>
        <Pencil size={14} />
        修改
      </Button>
      <Separator orientation="vertical" className={styles.actionDivider} />
      <Button variant="danger" className={styles.actionButton} onClick={onDelete}>
        <Trash2 size={14} />
        删除
      </Button>
    </div>
  );
}
