import { arrayMove } from "@dnd-kit/sortable";

import type { Project, ProjectStatus, ProjectTool } from "@/types/project";

function sortColumnProjects(projects: Project[]) {
  return [...projects].sort((left, right) => left.order - right.order);
}

export function normalizeProjectOrders(projects: Project[]): Project[] {
  const byStatus = new Map<ProjectStatus, Project[]>();

  for (const project of projects) {
    const items = byStatus.get(project.status) ?? [];
    items.push(project);
    byStatus.set(project.status, items);
  }

  const normalized = new Map<string, Project>();

  for (const [status, items] of byStatus.entries()) {
    for (const [order, project] of sortColumnProjects(items).entries()) {
      normalized.set(project.id, { ...project, status, order });
    }
  }

  return projects.map((project) => normalized.get(project.id) ?? project);
}

export function reorderProjectsWithinBoard(input: {
  projects: Project[];
  activeProjectId: string;
  destinationStatus: ProjectStatus;
  destinationIndex: number;
  now?: string;
}): Project[] {
  const { projects, activeProjectId, destinationStatus, destinationIndex, now } = input;
  const timestamp = now ?? new Date().toISOString();
  const activeProject = projects.find((project) => project.id === activeProjectId);

  if (!activeProject) {
    return projects;
  }

  const sourceItems = sortColumnProjects(
    projects.filter((project) => project.status === activeProject.status),
  );
  const sourceIndex = sourceItems.findIndex((project) => project.id === activeProject.id);

  if (sourceIndex === -1) {
    return projects;
  }

  if (activeProject.status === destinationStatus) {
    const reordered = arrayMove(sourceItems, sourceIndex, destinationIndex).map(
      (project, order) => ({
        ...project,
        order,
        updatedAt: project.id === activeProject.id ? timestamp : project.updatedAt,
      }),
    );
    const changed = new Map(reordered.map((project) => [project.id, project]));
    return projects.map((project) => changed.get(project.id) ?? project);
  }

  const nextSourceItems = [...sourceItems];
  nextSourceItems.splice(sourceIndex, 1);

  const destinationItems = sortColumnProjects(
    projects.filter((project) => project.status === destinationStatus),
  );
  const nextDestinationItems = [...destinationItems];
  nextDestinationItems.splice(destinationIndex, 0, {
    ...activeProject,
    status: destinationStatus,
    updatedAt: timestamp,
  });

  const changed = new Map<string, Project>();
  for (const [order, project] of nextSourceItems.entries()) {
    changed.set(project.id, { ...project, order });
  }
  for (const [order, project] of nextDestinationItems.entries()) {
    changed.set(project.id, { ...project, order });
  }

  return projects.map((project) => changed.get(project.id) ?? project);
}

export function updateProjectStatus(input: {
  projects: Project[];
  targetProjectId: string;
  status: ProjectStatus;
  now?: string;
}): Project[] {
  const { projects, targetProjectId, status, now } = input;
  const timestamp = now ?? new Date().toISOString();
  const target = projects.find((project) => project.id === targetProjectId);

  if (!target) {
    return projects;
  }

  if (target.status === status) {
    return projects.map((project) =>
      project.id === targetProjectId ? { ...project, updatedAt: timestamp } : project,
    );
  }

  const destinationIndex = projects.filter((project) => project.status === status).length;
  return normalizeProjectOrders(
    reorderProjectsWithinBoard({
      projects,
      activeProjectId: targetProjectId,
      destinationStatus: status,
      destinationIndex,
      now: timestamp,
    }),
  );
}

export function updateProjectTool(input: {
  projects: Project[];
  targetProjectId: string;
  tool: ProjectTool;
  now?: string;
}): Project[] {
  const { projects, targetProjectId, tool, now } = input;
  const timestamp = now ?? new Date().toISOString();

  return projects.map((project) =>
    project.id === targetProjectId
      ? { ...project, tool, updatedAt: timestamp }
      : project,
  );
}

export function removeProject(input: {
  projects: Project[];
  targetProjectId: string;
}): Project[] {
  const remaining = input.projects.filter((project) => project.id !== input.targetProjectId);
  return normalizeProjectOrders(remaining);
}
