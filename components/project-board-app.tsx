"use client";

import { type CSSProperties, useEffect, useMemo, useState } from "react";

import { AddProjectDialog } from "@/components/add-project-dialog";
import { AgentPanel } from "@/components/agent-panel";
import { Board } from "@/components/board";
import {
  removeProject,
  updateProjectStatus as applyProjectStatusUpdate,
  updateProjectTool as applyProjectToolUpdate,
} from "@/lib/project-operations";
import { createProject, deleteProject, getProjects, putProjects } from "@/lib/project-store";
import { TOOL_LABELS, type AgentAction, type Project } from "@/types/project";

import styles from "./project-board-app.module.css";

function getSingleMatch(projects: Project[], targetName: string) {
  const normalized = targetName.trim().toLowerCase();
  return projects.filter((project) => project.name.trim().toLowerCase() === normalized);
}

export function ProjectBoardApp() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [agentDraft, setAgentDraft] = useState("");
  const [agentPanelCollapsed, setAgentPanelCollapsed] = useState(false);

  useEffect(() => {
    let active = true;

    getProjects()
      .then((items) => {
        if (active) {
          setProjects(items);
          setLoading(false);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : "加载项目失败。");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const content = useMemo(() => {
    if (loading) {
      return <div className={styles.placeholder}>正在加载本地项目数据...</div>;
    }

    if (error) {
      return <div className={styles.placeholder}>{error}</div>;
    }

    return (
      <Board
        projects={projects}
        onAddClick={() => setDialogOpen(true)}
        onTryExample={() => setAgentDraft("新增「论文修改」")}
        onDeleteProject={handleDeleteProject}
        onProjectsReordered={async (nextProjects) => {
          setProjects(nextProjects);
          await putProjects(nextProjects);
        }}
      />
    );
  }, [error, loading, projects]);

  async function handleCreateProject(payload: {
    name: string;
    tool: Project["tool"];
    status: Project["status"];
  }) {
    const project = await createProject(payload);
    setProjects((current) => [...current, project]);
  }

  async function handleDeleteProject(projectId: string) {
    await deleteProject(projectId);
    setProjects((current) => removeProject({ projects: current, targetProjectId: projectId }));
  }

  async function handleAgentAction(action: AgentAction): Promise<string> {
    switch (action.type) {
      case "create_project": {
        await handleCreateProject(action.project);
        return `已新增项目「${action.project.name}」，工具是 ${TOOL_LABELS[action.project.tool]}。`;
      }
      case "delete_project": {
        const matches = getSingleMatch(projects, action.targetName);
        if (matches.length === 0) {
          return `没有找到「${action.targetName}」，所以这次没有删掉任何项目。`;
        }
        if (matches.length > 1) {
          return `看板里有多个「${action.targetName}」，请你说得更具体一点。`;
        }

        await handleDeleteProject(matches[0].id);
        return `已删除项目「${action.targetName}」。`;
      }
      case "update_project_status": {
        const matches = getSingleMatch(projects, action.targetName);
        if (matches.length !== 1) {
          return matches.length === 0
            ? `没有找到「${action.targetName}」，这次没有改状态。`
            : `看板里有多个「${action.targetName}」，请你补充更准确的名称。`;
        }

        const target = matches[0];
        const nextProjects = applyProjectStatusUpdate({
          projects,
          targetProjectId: target.id,
          status: action.status,
        });
        setProjects(nextProjects);
        await putProjects(nextProjects);
        return action.reply;
      }
      case "update_project_tool": {
        const matches = getSingleMatch(projects, action.targetName);
        if (matches.length !== 1) {
          return matches.length === 0
            ? `没有找到「${action.targetName}」，这次没有改工具。`
            : `看板里有多个「${action.targetName}」，请你补充更准确的名称。`;
        }

        const nextProjects = applyProjectToolUpdate({
          projects,
          targetProjectId: matches[0].id,
          tool: action.tool,
        });
        setProjects(nextProjects);
        await putProjects(nextProjects);
        return action.reply;
      }
      case "answer_only":
      case "ask_followup":
        return action.reply;
      default:
        return "我先没有改动数据。";
    }
  }

  return (
    <main
      className={styles.shell}
      style={
        {
          "--agent-panel-current-width": agentPanelCollapsed
            ? "var(--agent-panel-collapsed-width)"
            : "var(--agent-panel-width)",
        } as CSSProperties
      }
    >
      <div className={styles.boardPane}>{content}</div>
      <AgentPanel
        projects={projects}
        onAction={handleAgentAction}
        draftValue={agentDraft}
        onDraftValueChange={setAgentDraft}
        collapsed={agentPanelCollapsed}
        onToggleCollapse={() => setAgentPanelCollapsed((current) => !current)}
      />
      <AddProjectDialog open={dialogOpen} onOpenChange={setDialogOpen} onSubmit={handleCreateProject} />
    </main>
  );
}
