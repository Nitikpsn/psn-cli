import {
  TextAttributes,
  type InputRenderable,
  type KeyEvent,
  type ScrollBoxRenderable,
} from "@opentui/core";
import { useKeyboard, useRenderer } from "@opentui/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getTasksPath, loadTasks, saveTasks } from "./storage.ts";
import {
  clearCompleted,
  createTask,
  deleteTask,
  nextPriority,
  priorityMeta,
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

// Number keys let you pick a priority directly.
const priorityKeys: Record<string, Priority> = {
  "1": "high",
  "2": "medium",
  "3": "low",
};

// The screen is either typing a new task or browsing the list.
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

  // Work out which row is highlighted. When nothing is selected yet we
  // fall back to the first task so the list always has a cursor.
  let selectedIndex = -1;
  if (sortedTasks.length > 0) {
    selectedIndex = 0;
    for (let i = 0; i < sortedTasks.length; i++) {
      if (sortedTasks[i]?.id === selectedId) {
        selectedIndex = i;
        break;
      }
    }
  }

  const selectedTask = sortedTasks[selectedIndex];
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

  // Keep the selected row visible as the list grows or the cursor moves.
  useEffect(() => {
    if (!selectedTask) return;
    listRef.current?.scrollChildIntoView(`task-${selectedTask.id}`, {
      align: "nearest",
      inset: 1,
    });
  }, [sortedTasks, selectedTask]);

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

    let nextIndex = selectedIndex + delta;
    if (nextIndex < 0) nextIndex = 0;
    if (nextIndex > sortedTasks.length - 1) nextIndex = sortedTasks.length - 1;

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

    // Select whatever took its place, or the new last task.
    let nextTask = remaining[selectedIndex];
    if (!nextTask) nextTask = remaining[remaining.length - 1];

    setSelectedId(nextTask?.id ?? null);
    setTasks((current) => deleteTask(current, selectedTask.id));
    setStatus(`Deleted "${selectedTask.title}"`);
  };

  const changePriority = (value: Priority) => {
    if (!selectedTask || selectedTask.priority === value) return;

    setTasks((current) => setTaskPriority(current, selectedTask.id, value));
    setStatus(`${priorityMeta[value].label} priority · "${selectedTask.title}"`);
  };

  const clearDone = () => {
    const doneCount = tasks.filter((task) => task.completed).length;
    if (doneCount === 0) {
      setStatus("No completed tasks to clear");
      return;
    }

    setTasks((current) => clearCompleted(current));
    setSelectedId(null);
    setStatus(
      `Cleared ${doneCount} completed task${doneCount === 1 ? "" : "s"}`,
    );
  };

  const handleInputKey = (key: KeyEvent) => {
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

    if (!key.ctrl) return;

    // Ctrl+P cycles through high, medium, and low.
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
  };

  const handleListKey = (key: KeyEvent) => {
    if (key.name === "up" || key.name === "k") {
      key.preventDefault();
      moveSelection(-1);
      return;
    }

    if (key.name === "down" || key.name === "j") {
      key.preventDefault();
      moveSelection(1);
      return;
    }

    if (key.name === "home") {
      key.preventDefault();
      const first = sortedTasks[0];
      if (first) setSelectedId(first.id);
      return;
    }

    if (key.name === "end") {
      key.preventDefault();
      const last = sortedTasks[sortedTasks.length - 1];
      if (last) setSelectedId(last.id);
      return;
    }

    if (key.name === "return" || key.name === "space") {
      key.preventDefault();
      toggleSelected();
      return;
    }

    if (key.name === "d" || key.name === "delete") {
      key.preventDefault();
      deleteSelected();
      return;
    }

    if (key.name === "c") {
      key.preventDefault();
      clearDone();
      return;
    }

    if (key.name === "p") {
      key.preventDefault();
      if (selectedTask) changePriority(nextPriority(selectedTask.priority));
      return;
    }

    if (key.name === "1" || key.name === "2" || key.name === "3") {
      key.preventDefault();
      const next = priorityKeys[key.name];
      if (next) changePriority(next);
      return;
    }

    if (key.name === "a" || key.name === "i" || key.name === "tab") {
      key.preventDefault();
      setFocus("input");
      return;
    }

    if (key.name === "escape") {
      key.preventDefault();
      setFocus("input");
      return;
    }

    if (key.name === "q") {
      key.preventDefault();
      quit();
    }
  };

  useKeyboard((key) => {
    // Ctrl+C quits no matter which part of the screen is focused.
    if (key.ctrl && key.name === "c") {
      key.preventDefault();
      quit();
      return;
    }

    if (focus === "input") {
      handleInputKey(key);
    } else {
      handleListKey(key);
    }
  });

  const help =
    focus === "input"
      ? "Enter add · Tab manage · Ctrl+P priority · Esc clear · Ctrl+C quit"
      : "↑/↓ move · space done · 1-3 priority · d delete · c clear done · a add · q quit";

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
          {activeCount} open · {completedCount} done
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
          <text fg={colors.faint}> (Ctrl+P to cycle)</text>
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
              <text fg={colors.muted}>Nothing here yet.</text>
              <text fg={colors.faint}>
                Type a task above and press Enter to add it.
              </text>
              <text fg={colors.faint}>
                Then press Tab to manage it, and Space to mark it done.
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
