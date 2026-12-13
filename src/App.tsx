import {
  TextAttributes,
  type InputRenderable,
  type ScrollBoxRenderable,
} from "@opentui/core";
import { useKeyboard, useRenderer } from "@opentui/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getTasksPath, loadTasks, saveTasks } from "./storage.ts";
import {
  priorityMeta,
  createTask,
  deleteTask,
  nextPriority,
  setTaskPriority,
  sortTasks,
  toggleTask,
} from "./tasks.ts";
import type { Priority, Task } from "./types.ts";

const tasksPath = getTasksPath();

const colors = {
  accent: "#7aa2f7",
  border: "#334155",
  text: "#e2e8f0",
  muted: "#64748b",
  faint: "#475569",
  selected: "#1e293b",
  danger: "#f87171",
  success: "#4ade80",
} as const;

const priorityKeys: Record<string, Priority> = {
  "1": "high",
  "2": "medium",
  "3": "low",
};

type Focus = "input" | "list";

export function App() {
  const renderer = useRenderer();

  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [priority, setPriority] = useState<Priority>("medium");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<Focus>("input");
  const [status, setStatus] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);

  const inputRef = useRef<InputRenderable>(null);
  const listRef = useRef<ScrollBoxRenderable>(null);
  const hydrated = useRef(false);

  const sortedTasks = useMemo(() => sortTasks(tasks), [tasks]);

  const selectedIndex =
    sortedTasks.length === 0
      ? -1
      : Math.max(0, sortedTasks.findIndex((task) => task.id === selectedId));
  const selectedTask = selectedIndex >= 0 ? sortedTasks[selectedIndex] : undefined;

  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;

  // Skip the first save so a bad file is not overwritten on startup.
  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }

    try {
      saveTasks(tasks);
      setStorageError(null);
    } catch (error) {
      setStorageError(
        `Could not save tasks: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }, [tasks]);

  useEffect(() => {
    if (!selectedTask) return;
    listRef.current?.scrollChildIntoView(`task-${selectedTask.id}`, {
      align: "nearest",
      inset: 1,
    });
  }, [sortedTasks, selectedIndex, selectedTask]);

  const quit = () => renderer.destroy();

  const addTask = (rawTitle: string) => {
    const title = rawTitle.trim();
    if (title.length === 0) return;

    const task = createTask(title, priority);
    setTasks((current) => [...current, task]);
    setSelectedId(task.id);
    setStatus(`Added "${task.title}"`);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const moveSelection = (delta: number) => {
    if (sortedTasks.length === 0) return;

    const nextIndex = Math.max(
      0,
      Math.min(sortedTasks.length - 1, selectedIndex + delta),
    );
    const next = sortedTasks[nextIndex];
    if (next) setSelectedId(next.id);
  };

  const toggleSelected = () => {
    if (!selectedTask) return;

    setTasks((current) => toggleTask(current, selectedTask.id));
    setStatus(
      selectedTask.completed
        ? `Reopened "${selectedTask.title}"`
        : `Completed "${selectedTask.title}"`,
    );
  };

  const deleteSelected = () => {
    if (!selectedTask) return;

    const remaining = sortedTasks.filter((task) => task.id !== selectedTask.id);
    const fallback =
      remaining[Math.min(selectedIndex, remaining.length - 1)] ??
      remaining[remaining.length - 1] ??
      null;

    setSelectedId(fallback?.id ?? null);
    setTasks((current) => deleteTask(current, selectedTask.id));
    setStatus(`Deleted "${selectedTask.title}"`);
  };

  const changePriority = (value: Priority) => {
    if (!selectedTask || selectedTask.priority === value) return;

    setTasks((current) => setTaskPriority(current, selectedTask.id, value));
    setStatus(`${priorityMeta[value].label} priority · "${selectedTask.title}"`);
  };

  useKeyboard((key) => {
    if (key.ctrl && key.name === "c") {
      key.preventDefault();
      quit();
      return;
    }

    if (focus === "input") {
      if (key.name === "tab") {
        key.preventDefault();
        setFocus("list");
        return;
      }

      if (key.name === "escape") {
        key.preventDefault();
        if (inputRef.current?.value) {
          inputRef.current.value = "";
          setStatus("Draft cleared");
        } else {
          setFocus("list");
        }
        return;
      }

      if (key.ctrl) {
        if (key.name === "p") {
          key.preventDefault();
          const next = nextPriority(priority);
          setPriority(next);
          setStatus(`New task priority: ${priorityMeta[next].label}`);
          return;
        }

        const next = priorityKeys[key.name];
        if (next) {
          key.preventDefault();
          setPriority(next);
          setStatus(`New task priority: ${priorityMeta[next].label}`);
        }
      }
      return;
    }

    switch (key.name) {
      case "up":
      case "k":
        key.preventDefault();
        moveSelection(-1);
        break;
      case "down":
      case "j":
        key.preventDefault();
        moveSelection(1);
        break;
      case "home":
        key.preventDefault();
        if (sortedTasks[0]) setSelectedId(sortedTasks[0].id);
        break;
      case "end": {
        key.preventDefault();
        const last = sortedTasks[sortedTasks.length - 1];
        if (last) setSelectedId(last.id);
        break;
      }
      case "return":
      case "space":
        key.preventDefault();
        toggleSelected();
        break;
      case "d":
      case "delete":
        key.preventDefault();
        deleteSelected();
        break;
      case "p":
        key.preventDefault();
        if (selectedTask) changePriority(nextPriority(selectedTask.priority));
        break;
      case "1":
      case "2":
      case "3": {
        key.preventDefault();
        const next = priorityKeys[key.name];
        if (next) changePriority(next);
        break;
      }
      case "a":
      case "i":
      case "tab":
        key.preventDefault();
        setFocus("input");
        break;
      case "escape":
        key.preventDefault();
        setFocus("input");
        break;
      case "q":
        key.preventDefault();
        quit();
        break;
      default:
        break;
    }
  });

  const help =
    focus === "input"
      ? "Enter add · Tab manage · Ctrl+P priority · Esc clear · Ctrl+C quit"
      : "↑/↓ select · space done · 1-3 priority · d delete · a add · q quit";

  return (
    <box
      flexDirection="column"
      flexGrow={1}
      border
      borderStyle="rounded"
      borderColor={colors.border}
      paddingX={2}
      paddingY={1}
      gap={1}
    >
      <box flexDirection="column" flexShrink={0}>
        <text fg={colors.accent} attributes={TextAttributes.BOLD}>
          Task Manager
        </text>
        <text fg={colors.muted}>
          A simple task list · {activeCount} open · {completedCount} done
        </text>
      </box>

      <box flexDirection="column" flexShrink={0}>
        <text fg={colors.text} attributes={TextAttributes.BOLD}>
          Add a task
        </text>
        <box
          height={3}
          border
          borderStyle="rounded"
          borderColor={focus === "input" ? colors.accent : colors.border}
          paddingLeft={1}
          paddingRight={1}
        >
          <input
            ref={inputRef}
            focused={focus === "input"}
            placeholder="Type a task and press Enter..."
            onSubmit={addTask}
          />
        </box>
        <box flexDirection="row">
          <text fg={colors.muted}>Priority: </text>
          <text
            fg={priorityMeta[priority].color}
            attributes={TextAttributes.BOLD}
          >
            {priorityMeta[priority].name}
          </text>
          <text fg={colors.faint}> (press Ctrl+P to change)</text>
        </box>
      </box>

      <box flexDirection="column" flexGrow={1} flexShrink={1}>
        <text fg={colors.text} attributes={TextAttributes.BOLD} flexShrink={0}>
          Your tasks ({tasks.length})
        </text>
        <scrollbox
          ref={listRef}
          flexGrow={1}
          focusable={false}
          scrollY
          scrollX={false}
          paddingTop={1}
          paddingLeft={1}
          paddingRight={1}
          verticalScrollbarOptions={{
            showArrows: false,
            trackOptions: {
              foregroundColor: colors.faint,
              backgroundColor: colors.selected,
            },
          }}
        >
          {sortedTasks.length === 0 ? (
            <box flexDirection="column">
              <text fg={colors.muted}>No tasks yet.</text>
              <text fg={colors.faint}>
                Type a task above and press Enter to add it.
              </text>
            </box>
          ) : (
            sortedTasks.map((task, index) => {
              const isSelected = index === selectedIndex;
              const meta = priorityMeta[task.priority];

              return (
                <box
                  key={task.id}
                  id={`task-${task.id}`}
                  flexDirection="row"
                  height={1}
                  flexShrink={0}
                  backgroundColor={isSelected ? colors.selected : undefined}
                  paddingLeft={1}
                  paddingRight={1}
                  onMouseDown={() => {
                    setSelectedId(task.id);
                    setFocus("list");
                  }}
                >
                  <text fg={isSelected ? colors.accent : colors.faint}>
                    {isSelected ? "▸ " : "  "}
                  </text>
                  <text fg={task.completed ? colors.success : colors.muted}>
                    {task.completed ? "[x] " : "[ ] "}
                  </text>
                  <text fg={meta.color} attributes={TextAttributes.BOLD}>
                    {meta.label.padEnd(5)}
                  </text>
                  <text
                    flexGrow={1}
                    fg={task.completed ? colors.muted : colors.text}
                    attributes={
                      task.completed
                        ? TextAttributes.STRIKETHROUGH | TextAttributes.DIM
                        : TextAttributes.NONE
                    }
                    wrapMode="none"
                    truncate
                  >
                    {task.title}
                  </text>
                </box>
              );
            })
          )}
        </scrollbox>
      </box>

      <box flexDirection="column" height={2} flexShrink={0}>
        <text fg={colors.faint} wrapMode="none" truncate>
          {`Keys: ${help}`}
        </text>
        <text
          fg={storageError ? colors.danger : colors.faint}
          wrapMode="none"
          truncate
        >
          {storageError ?? status ?? `Saved automatically to ${tasksPath}`}
        </text>
      </box>
    </box>
  );
}
