import {
  TextAttributes,
  type InputRenderable,
  type KeyEvent,
  type ScrollBoxRenderable,
} from "@opentui/core";
import { useKeyboard, useTerminalDimensions } from "@opentui/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { Layout } from "../components/Layout.tsx";
import {
  clearCompleted,
  createTask,
  deleteTask,
  nextPriority,
  priorityMeta,
  setTaskPriority,
  sortTasks,
  toggleTask,
} from "../tasks.ts";
import { colors, scrollbarOptions } from "../theme.ts";
import type { Priority, Task } from "../types.ts";

// Number keys let you pick a priority directly.
const priorityKeys: Record<string, Priority> = {
  "1": "high",
  "2": "medium",
  "3": "low",
};

const priorityShort: Record<Priority, string> = {
  high: "high",
  medium: "med",
  low: "low",
};

// The screen is either typing a new task or browsing the list.
type Focus = "input" | "list";

interface TasksScreenProps {
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  storageError: string | null;
  onHome: () => void;
  onQuit: () => void;
}

export function TasksScreen({
  tasks,
  setTasks,
  storageError,
  onHome,
  onQuit,
}: TasksScreenProps) {
  const { width } = useTerminalDimensions();
  const [priority, setPriority] = useState<Priority>("medium");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<Focus>("input");
  const [status, setStatus] = useState<string | null>(null);

  const inputRef = useRef<InputRenderable>(null);
  const listRef = useRef<ScrollBoxRenderable>(null);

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

  // Keep the selected row visible as the list grows or the cursor moves.
  useEffect(() => {
    if (!selectedTask) return;
    listRef.current?.scrollChildIntoView(`task-${selectedTask.id}`, {
      align: "nearest",
      inset: 1,
    });
  }, [sortedTasks, selectedTask]);

  const addTask = (rawTitle: string) => {
    const title = rawTitle.trim();
    if (title.length === 0) return;

    const task = createTask(title, priority);
    setTasks((current) => [...current, task]);
    setSelectedId(task.id);
    setStatus(`added "${task.title}"`);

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
        ? `reopened "${selectedTask.title}"`
        : `completed "${selectedTask.title}"`,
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
    setStatus(`deleted "${selectedTask.title}"`);
  };

  const changePriority = (value: Priority) => {
    if (!selectedTask || selectedTask.priority === value) return;

    setTasks((current) => setTaskPriority(current, selectedTask.id, value));
    setStatus(`${priorityMeta[value].name.toLowerCase()} priority · "${selectedTask.title}"`);
  };

  const clearDone = () => {
    const doneCount = tasks.filter((task) => task.completed).length;
    if (doneCount === 0) {
      setStatus("no completed tasks to clear");
      return;
    }

    setTasks((current) => clearCompleted(current));
    setSelectedId(null);
    setStatus(`cleared ${doneCount} completed task${doneCount === 1 ? "" : "s"}`);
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
        setStatus("draft cleared");
      } else {
        onHome();
      }
      return;
    }

    if (!key.ctrl) return;

    // Ctrl+P cycles through high, medium, and low.
    if (key.name === "p") {
      key.preventDefault();
      const next = nextPriority(priority);
      setPriority(next);
      setStatus(`new task priority: ${priorityMeta[next].name.toLowerCase()}`);
      return;
    }

    const next = priorityKeys[key.name];
    if (next) {
      key.preventDefault();
      setPriority(next);
      setStatus(`new task priority: ${priorityMeta[next].name.toLowerCase()}`);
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
      onHome();
      return;
    }

    if (key.name === "q") {
      key.preventDefault();
      onQuit();
    }
  };

  useKeyboard((key) => {
    // Ctrl+C quits no matter which part of the screen is focused.
    if (key.ctrl && key.name === "c") {
      key.preventDefault();
      onQuit();
      return;
    }

    if (focus === "input") {
      handleInputKey(key);
    } else {
      handleListKey(key);
    }
  });

  const hints =
    focus === "input"
      ? width >= 90
        ? "enter add · tab manage · ctrl+p priority · esc back · ctrl+c quit"
        : "enter add · tab list · ctrl+p · esc back"
      : width >= 90
        ? "↑↓ move · space done · 1-3 priority · d delete · c clear · a add · esc back · q quit"
        : "↑↓ · space · 1-3 · d · c · a · esc";

  const message = storageError ?? status ?? "saved automatically";

  return (
    <Layout
      title="tasks"
      subtitle={`${activeCount} open · ${completedCount} done`}
      hints={hints}
      message={message}
      tone={storageError ? "danger" : status ? "accent" : "muted"}
    >
      <box flexDirection="column" flexGrow={1} gap={1}>
        <box
          flexDirection="row"
          alignItems="center"
          flexShrink={0}
          paddingX={1}
          border={["bottom"]}
          borderColor={focus === "input" ? colors.accent : colors.border}
        >
          <text fg={focus === "input" ? colors.accent : colors.faint}>
            {"> "}
          </text>
          <input
            ref={inputRef}
            focused={focus === "input"}
            flexGrow={1}
            placeholder="new task..."
            placeholderColor={colors.faint}
            textColor={colors.text}
            onSubmit={addTask}
          />
          <text
            fg={priorityMeta[priority].color}
            attributes={TextAttributes.BOLD}
          >
            {priorityShort[priority]}
          </text>
        </box>

        <box flexDirection="column" flexGrow={1} flexShrink={1} minHeight={0}>
          <box
            flexDirection="row"
            flexShrink={0}
            paddingX={1}
          >
            <text fg={colors.faint}>{`       pri  task`}</text>
          </box>

          <scrollbox
            ref={listRef}
            flexGrow={1}
            focusable={false}
            scrollY
            scrollX={false}
            paddingTop={1}
            paddingLeft={1}
            paddingRight={1}
            verticalScrollbarOptions={scrollbarOptions}
          >
            {sortedTasks.length === 0 ? (
              <box flexDirection="column" gap={0}>
                <text fg={colors.muted}>nothing here yet.</text>
                <text fg={colors.faint}>type above and press enter.</text>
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
                    <text
                      flexShrink={0}
                      fg={isSelected ? colors.accent : colors.faint}
                    >
                      {isSelected ? "▸ " : "  "}
                    </text>
                    <text
                      flexShrink={0}
                      fg={task.completed ? colors.success : colors.muted}
                    >
                      {task.completed ? "[x] " : "[ ] "}
                    </text>
                    <text
                      flexShrink={0}
                      fg={task.completed ? colors.faint : meta.color}
                      attributes={TextAttributes.BOLD}
                    >
                      {priorityShort[task.priority].padEnd(5)}
                    </text>
                    <text
                      flexGrow={1}
                      fg={task.completed ? colors.faint : colors.text}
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
      </box>
    </Layout>
  );
}
