import { describe, expect, test } from "bun:test";
import {
  clearCompleted,
  createTask,
  deleteTask,
  nextPriority,
  setTaskPriority,
  sortTasks,
  toggleTask,
} from "./tasks.ts";
import type { Task } from "./types.ts";

function task(overrides: Partial<Task> & Pick<Task, "id" | "title">): Task {
  return {
    completed: false,
    priority: "medium",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("createTask", () => {
  test("trims the title and applies defaults", () => {
    const created = createTask("  Write the report  ");

    expect(created.title).toBe("Write the report");
    expect(created.completed).toBe(false);
    expect(created.priority).toBe("medium");
    expect(created.id.length).toBeGreaterThan(0);
    expect(Number.isNaN(Date.parse(created.createdAt))).toBe(false);
  });

  test("creates unique ids", () => {
    const first = createTask("One");
    const second = createTask("Two");

    expect(first.id).not.toBe(second.id);
  });
});

describe("sortTasks", () => {
  test("puts active tasks before completed ones, then orders by priority", () => {
    const tasks = [
      task({ id: "done", title: "Done", completed: true, priority: "high" }),
      task({ id: "low", title: "Low", priority: "low" }),
      task({ id: "high", title: "High", priority: "high" }),
      task({ id: "medium", title: "Medium", priority: "medium" }),
    ];

    expect(sortTasks(tasks).map((item) => item.id)).toEqual([
      "high",
      "medium",
      "low",
      "done",
    ]);
  });

  test("uses creation time to break priority ties", () => {
    const tasks = [
      task({
        id: "newer",
        title: "Newer",
        createdAt: "2026-02-01T00:00:00.000Z",
      }),
      task({
        id: "older",
        title: "Older",
        createdAt: "2026-01-01T00:00:00.000Z",
      }),
    ];

    expect(sortTasks(tasks).map((item) => item.id)).toEqual(["older", "newer"]);
  });

  test("does not mutate the input", () => {
    const tasks = [
      task({ id: "low", title: "Low", priority: "low" }),
      task({ id: "high", title: "High", priority: "high" }),
    ];         
    const original = [...tasks];

    sortTasks(tasks);

    expect(tasks).toEqual(original);
  });
});

describe("task mutations", () => {
  test("toggles only the matching task", () => {
    const tasks = [
      task({ id: "a", title: "A" }),
      task({ id: "b", title: "B" }),
    ];

    const result = toggleTask(tasks, "a");

    expect(result[0]?.completed).toBe(true);
    expect(result[1]?.completed).toBe(false);
    expect(tasks[0]?.completed).toBe(false);
  });

  test("deletes only the matching task", () => {
    const tasks = [
      task({ id: "a", title: "A" }),
      task({ id: "b", title: "B" }),
    ];

    expect(deleteTask(tasks, "a").map((item) => item.id)).toEqual(["b"]);
  });

  test("updates the priority of only the matching task", () => {
    const tasks = [
      task({ id: "a", title: "A", priority: "low" }),
      task({ id: "b", title: "B", priority: "low" }),
    ];

    const result = setTaskPriority(tasks, "b", "high");

    expect(result[0]?.priority).toBe("low");
    expect(result[1]?.priority).toBe("high");
  });

  test("clears completed tasks and keeps the rest", () => {
    const tasks = [
      task({ id: "a", title: "A", completed: true }),
      task({ id: "b", title: "B", completed: false }),
      task({ id: "c", title: "C", completed: true }),
    ];

    expect(clearCompleted(tasks).map((item) => item.id)).toEqual(["b"]);
  });

  test("does nothing when there are no completed tasks", () => {
    const tasks = [task({ id: "a", title: "A" })];

    expect(clearCompleted(tasks)).toEqual(tasks);
  });
});

describe("nextPriority", () => {
  test("cycles through priorities in both directions", () => {
    expect(nextPriority("high")).toBe("medium");
    expect(nextPriority("medium")).toBe("low");
    expect(nextPriority("low")).toBe("high");
    expect(nextPriority("high", -1)).toBe("low");
  });
});
