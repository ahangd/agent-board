import { PROJECT_STATUSES, type ProjectStatus } from "@/types/project";

function getColumnTarget(status: ProjectStatus, index: number) {
  return (
    document.querySelector<HTMLElement>(
      `[data-board-handle="true"][data-status="${status}"][data-index="${index}"]`,
    ) ??
    document.querySelector<HTMLElement>(
      `[data-board-handle="true"][data-status="${status}"]:last-of-type`,
    ) ??
    document.querySelector<HTMLElement>(`[data-board-empty="true"][data-status="${status}"]`)
  );
}

export function moveCardFocus(status: ProjectStatus, index: number, key: string) {
  if (key === "ArrowUp") {
    const target = getColumnTarget(status, index - 1);
    if (target) {
      target.focus();
      return true;
    }
    return false;
  }

  if (key === "ArrowDown") {
    const target = getColumnTarget(status, index + 1);
    if (target) {
      target.focus();
      return true;
    }
    return false;
  }

  const statusIndex = PROJECT_STATUSES.indexOf(status);
  if (statusIndex === -1) {
    return false;
  }

  const nextStatus =
    key === "ArrowLeft"
      ? PROJECT_STATUSES[statusIndex - 1]
      : key === "ArrowRight"
        ? PROJECT_STATUSES[statusIndex + 1]
        : undefined;

  if (!nextStatus) {
    return false;
  }

  const target = getColumnTarget(nextStatus, index);
  if (target) {
    target.focus();
    return true;
  }

  return false;
}

export function moveEmptyColumnFocus(status: ProjectStatus, key: string) {
  const statusIndex = PROJECT_STATUSES.indexOf(status);
  if (statusIndex === -1) {
    return false;
  }

  const nextStatus =
    key === "ArrowLeft"
      ? PROJECT_STATUSES[statusIndex - 1]
      : key === "ArrowRight"
        ? PROJECT_STATUSES[statusIndex + 1]
        : undefined;

  if (!nextStatus) {
    return false;
  }

  const target = getColumnTarget(nextStatus, 0);
  if (target) {
    target.focus();
    return true;
  }

  return false;
}
