import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getTasksPath, loadTasks, saveTasks } from "./storage.ts";
import type { Task } from "./types.ts";

let directory: string;
let file: string;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "psn-cli-test-"));
  file = join(directory, "nested", "tasks.json");
});

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

const sample: Task[] = [
  {
    id: "1",
    title: "Buy milk",
    completed: false,
    priority: "high",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "2",
    title: "Ship it",
    completed: true,
    priority: "low",
    createdAt: "2026-01-02T00:00:00.000Z",
  },
];

describe("getTasksPath", () => {
  test("uses the home directory by default", () => {
    expect(getTasksPath({}).endsWith(join(".psn-cli", "tasks.json"))).toBe(true);
  });

  test("honours PSN_CLI_TASKS_FILE", () => {
    expect(getTasksPath({ PSN_CLI_TASKS_FILE: "/tmp/custom.json" })).toBe(
      "/tmp/custom.json",
    );
  });
});

describe("loadTasks", () => {
  test("returns an empty list when the file does not exist", () => {
    expect(loadTasks(file)).toEqual([]);
  });

  test("returns an empty list when the file is not valid JSON", () => {
    const corruptFile = join(directory, "corrupt.json");
    writeFileSync(corruptFile, "{ not json", "utf8");
    expect(loadTasks(corruptFile)).toEqual([]);
  });

  test("ignores entries that do not look like tasks", () => {
    const existingFile = join(directory, "tasks.json");
    writeFileSync(
      existingFile,
      JSON.stringify([
        ...sample,
        { id: "3", title: "No priority" },
        { nope: true },
        null,
      ]),
      "utf8",
    );

    expect(loadTasks(existingFile)).toEqual(sample);
  });
});

describe("saveTasks", () => {
  test("creates parent directories and round-trips tasks", () => {
    saveTasks(sample, file);

    expect(loadTasks(file)).toEqual(sample);
    expect(readFileSync(file, "utf8")).toContain('"Buy milk"');
  });

  test("writes readable, formatted JSON", () => {
    saveTasks(sample, file);

    const contents = readFileSync(file, "utf8");
    expect(contents.endsWith("\n")).toBe(true);
    expect(contents).toContain('\n  {\n    "id": "1"');
  });
});
