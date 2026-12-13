import { useRenderer } from "@opentui/react";
import { useEffect, useRef, useState } from "react";
import { useStopwatch } from "./hooks/useStopwatch.ts";
import { useTimer } from "./hooks/useTimer.ts";
import { HomeScreen } from "./screens/HomeScreen.tsx";
import { StopwatchScreen } from "./screens/StopwatchScreen.tsx";
import { TasksScreen } from "./screens/TasksScreen.tsx";
import { TimerScreen } from "./screens/TimerScreen.tsx";
import { loadTasks, saveTasks } from "./storage.ts";
import type { ScreenId, Task } from "./types.ts";

export function App() {
  const renderer = useRenderer();

  const [screen, setScreen] = useState<ScreenId>("home");
  const [selectedFeature, setSelectedFeature] = useState(0);
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [storageError, setStorageError] = useState<string | null>(null);

  const hydrated = useRef(false);

  // Timer and stopwatch live above the pages so they keep counting while
  // the user browses elsewhere. They only repaint on screens that show them.
  const timer = useTimer(screen === "home" || screen === "timer");
  const stopwatch = useStopwatch(screen === "home" || screen === "stopwatch");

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

  const quit = () => renderer.destroy();
  const goHome = () => setScreen("home");

  const openTasks = tasks.filter((task) => !task.completed).length;
  const doneTasks = tasks.length - openTasks;

  if (screen === "tasks") {
    return (
      <TasksScreen
        tasks={tasks}
        setTasks={setTasks}
        storageError={storageError}
        onHome={goHome}
        onQuit={quit}
      />
    );
  }

  if (screen === "timer") {
    return <TimerScreen timer={timer} onHome={goHome} onQuit={quit} />;
  }

  if (screen === "stopwatch") {
    return (
      <StopwatchScreen stopwatch={stopwatch} onHome={goHome} onQuit={quit} />
    );
  }

  return (
    <HomeScreen
      openTasks={openTasks}
      doneTasks={doneTasks}
      timer={timer}
      stopwatch={stopwatch}
      selected={selectedFeature}
      onSelect={setSelectedFeature}
      onOpen={setScreen}
      onQuit={quit}
    />
  );
}
