import { PRIORITIES, type Priority, type Task } from "./types.ts";

export const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; name: string; color: string }
> = {
  high: { label: "HIGH", name: "High", color: "#f87171" },
  medium: { label: "MED", name: "Medium", color: "#fbbf24" },
  low: { label: "LOW", name: "Low", color: "#38bdf8" },
};

export function createTask(
  title: string,
  priority: Priority = "medium",
  now: Date = new Date(),
): Task {
  return {
    id: crypto.randomUUID(),
    title: title.trim(),
    completed: false,
    priority,
    createdAt: now.toISOString(),
  };
}


export function sortTasks(tasks: readonly Task[]): Task[] {
  return [...tasks].sort(
    (a, b) =>
      Number(a.completed) - Number(b.completed) ||
      PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
      a.createdAt.localeCompare(b.createdAt) ||
      a.id.localeCompare(b.id),
  );
}

export function nextPriority(current: Priority, step = 1): Priority {
  const index = PRIORITIES.indexOf(current);
  const nextIndex = (index + step + PRIORITIES.length) % PRIORITIES.length;
  return PRIORITIES[nextIndex] ?? "medium";
}

export function toggleTask(tasks: readonly Task[], id: string): Task[] {
  return tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
}

export function deleteTask(tasks: readonly Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function setTaskPriority(
  tasks: readonly Task[],
  id: string,
  priority: Priority,
): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, priority } : task));
}
