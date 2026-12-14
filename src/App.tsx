import { useRenderer } from "@opentui/react";
import { useEffect, useRef, useState } from "react";
import { useLarp } from "./hooks/useLarp.ts";
import { useStopwatch } from "./hooks/useStopwatch.ts";
import { useTimer } from "./hooks/useTimer.ts";
import { HomeScreen } from "./screens/HomeScreen.tsx";
import { LarpScreen } from "./screens/LarpScreen.tsx";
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

  // Timer, stopwatch, and LARP live above the pages so they keep updating
  // while the user browses elsewhere, and the home cards can show live state.
  const timer = useTimer(screen === "home" || screen === "timer");
  const stopwatch = useStopwatch(screen === "home" || screen === "stopwatch");
  const larp = useLarp(screen === "home" || screen === "larp");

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

  if (screen === "larp") {
    return <LarpScreen larp={larp} onHome={goHome} onQuit={quit} />;
  }

  return (
    <HomeScreen
      tasks={tasks}
      timer={timer}
      stopwatch={stopwatch}
      larp={larp}
      selected={selectedFeature}
      onSelect={setSelectedFeature}
      onOpen={setScreen}
      onQuit={quit}
    />
  );
}
