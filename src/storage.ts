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

/**
 * Tasks are stored as plain JSON so they can be inspected or backed up by hand.
 * Override the location with PSN_CLI_TASKS_FILE (useful for tests).
 */
export function getTasksPath(env: NodeJS.ProcessEnv = process.env): string {
  const override = env.PSN_CLI_TASKS_FILE?.trim();
  return override && override.length > 0
    ? override
    : join(homedir(), ".psn-cli", "tasks.json");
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

/**
 * Reads tasks from disk. A missing, unreadable, or malformed file is treated
 * as an empty list so the app can still start.
 */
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

/**
 * Writes tasks atomically: the JSON is written to a temporary file first and
 * then renamed over the target, so a crash cannot leave a half-written file.
 */
export function saveTasks(tasks: readonly Task[], file: string = getTasksPath()): void {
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
