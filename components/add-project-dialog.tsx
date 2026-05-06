"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PROJECT_STATUSES, PROJECT_TOOLS, STATUS_LABELS, TOOL_LABELS, type ProjectStatus, type ProjectTool } from "@/types/project";

import styles from "./add-project-dialog.module.css";

type AddProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: { name: string; tool: ProjectTool; status: ProjectStatus }) => Promise<void>;
};

export function AddProjectDialog({ open, onOpenChange, onSubmit }: AddProjectDialogProps) {
  const [name, setName] = useState("");
  const [tool, setTool] = useState<ProjectTool>("codex");
  const [status, setStatus] = useState<ProjectStatus>("planning");
  const [submitting, setSubmitting] = useState(false);

  const isDisabled = useMemo(() => !name.trim() || submitting, [name, submitting]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isDisabled) {
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), tool, status });
      setName("");
      setTool("codex");
      setStatus("planning");
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>新增项目</DialogTitle>
          <DialogDescription>只保留第一版需要的基础字段：名称、工具、状态。</DialogDescription>
        </DialogHeader>
        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span>项目名称</span>
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="例如：AI 简历生成器" />
          </label>
          <label className={styles.field}>
            <span>使用工具</span>
            <Select value={tool} onValueChange={(value) => setTool(value as ProjectTool)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROJECT_TOOLS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {TOOL_LABELS[item]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className={styles.field}>
            <span>当前状态</span>
            <Select value={status} onValueChange={(value) => setStatus(value as ProjectStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROJECT_STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {STATUS_LABELS[item]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <div className={styles.actions}>
            <Button type="submit" disabled={isDisabled}>
              {submitting ? "创建中..." : "创建项目"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
