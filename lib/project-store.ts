import { openProjectDatabase, PROJECT_STORE } from "@/lib/indexeddb";
import type { Project, ProjectStatus, ProjectTool } from "@/types/project";

export type CreateProjectInput = {
  name: string;
  tool: ProjectTool;
  status: ProjectStatus;
};

function sortProjects(projects: Project[]) {
  return [...projects].sort((left, right) => {
    if (left.status !== right.status) {
      return left.status.localeCompare(right.status);
    }

    if (left.order !== right.order) {
      return left.order - right.order;
    }

    return right.updatedAt.localeCompare(left.updatedAt);
  });
}

function withStore<T>(
  mode: IDBTransactionMode,
  runner: (store: IDBObjectStore, resolve: (value: T) => void, reject: (reason?: unknown) => void) => void,
): Promise<T> {
  return openProjectDatabase().then(
    (database) =>
      new Promise<T>((resolve, reject) => {
        const transaction = database.transaction(PROJECT_STORE, mode);
        const store = transaction.objectStore(PROJECT_STORE);

        transaction.onabort = () =>
          reject(transaction.error ?? new Error("IndexedDB 事务失败。"));
        transaction.onerror = () =>
          reject(transaction.error ?? new Error("IndexedDB 操作失败。"));
        transaction.oncomplete = () => database.close();

        runner(store, resolve, reject);
      }),
  );
}

export async function getProjects(): Promise<Project[]> {
  return withStore<Project[]>("readonly", (store, resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(sortProjects(request.result as Project[]));
    request.onerror = () =>
      reject(request.error ?? new Error("读取项目列表失败。"));
  });
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const existingProjects = await getProjects();
  const now = new Date().toISOString();
  const project: Project = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    tool: input.tool,
    status: input.status,
    order: existingProjects.filter((item) => item.status === input.status).length,
    createdAt: now,
    updatedAt: now,
  };

  await withStore<void>("readwrite", (store, resolve, reject) => {
    const request = store.put(project);
    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("保存项目失败。"));
  });

  return project;
}

export async function putProjects(projects: Project[]): Promise<void> {
  await withStore<void>("readwrite", (store, resolve, reject) => {
    let pending = projects.length;

    if (pending === 0) {
      resolve();
      return;
    }

    for (const project of projects) {
      const request = store.put(project);
      request.onsuccess = () => {
        pending -= 1;
        if (pending === 0) {
          resolve();
        }
      };
      request.onerror = () =>
        reject(request.error ?? new Error("批量保存项目失败。"));
    }
  });
}

export async function deleteProject(projectId: string): Promise<void> {
  await withStore<void>("readwrite", (store, resolve, reject) => {
    const request = store.delete(projectId);
    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("删除项目失败。"));
  });
}
