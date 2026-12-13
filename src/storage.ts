import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { isPriority, type Task } from "./types.ts";

// Handy for tests and for keeping a separate task list.
export function getTasksPath(env: NodeJS.ProcessEnv = process.env): string {
  const override = env.PSN_CLI_TASKS_FILE?.trim();
  return override || join(homedir(), ".psn-cli", "tasks.json");
}

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const task = value as Record<string, unknown>;
  return (
    typeof task.id === "string" &&
    typeof task.title === "string" &&
    typeof task.completed === "boolean" &&
    isPriority(task.priority) &&
    typeof task.createdAt === "string"
  );
}

// A missing or broken file just means an empty list.
export function loadTasks(file: string = getTasksPath()): Task[] {
  if (!existsSync(file)) return [];

  try {
    const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isTask);
  } catch {
    return [];
  }
}

// Write to a temp file first, then rename it into place.
export function saveTasks(tasks: Task[], file: string = getTasksPath()): void {
  mkdirSync(dirname(file), { recursive: true });

  const tempFile = `${file}.${process.pid}.tmp`;
  const contents = `${JSON.stringify(tasks, null, 2)}\n`;

  try {
    writeFileSync(tempFile, contents, "utf8");
    renameSync(tempFile, file);
  } finally {
    rmSync(tempFile, { force: true });
  }
}
