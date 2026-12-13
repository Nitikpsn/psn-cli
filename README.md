# psn-cli

A keyboard-driven productivity suite for the terminal, built with OpenTUI,
React, TypeScript, and Bun. It opens on a home screen with three tools —
tasks, a countdown timer, and a stopwatch — and saves everything locally.

## Features

- Home screen with feature cards and live stats
- Tasks with priorities, completion, and one-key clearing
- Countdown timer with presets that keeps running on other pages
- Stopwatch with laps that also keeps running in the background
- Automatic local persistence with atomic JSON writes
- Keyboard-first UI with a responsive card layout
- No accounts, no network, no database

## Tech stack

| Technology | Used for                          |
| ---------- | --------------------------------- |
| TypeScript | Application logic and type safety |
| OpenTUI    | Terminal rendering                |
| React      | Components and state              |
| Bun        | Runtime, packages, and tests      |
| JSON       | Local task storage                |
| Git        | Version control                   |

## Requirements

- [Bun](https://bun.sh/) 1.3.14 or later

See the [OpenTUI runtime support documentation](https://opentui.com/docs/getting-started/runtime-support/) for platform requirements.

## Getting started

```bash
bun install
bun start
```

Use `bun dev` to run with file watching.

## The home screen

The app starts on **Home**. Each tool is a card showing a live summary: open
and completed task counts, time left on the timer, or the running stopwatch.

| Key                   | Action                        |
| --------------------- | ----------------------------- |
| `↑` / `↓` / `←` / `→` | Move between cards            |
| `h` / `j` / `k` / `l` | Move between cards (vim keys) |
| `Enter` / `Space`     | Open the selected tool        |
| `1` / `2` / `3`       | Jump straight to a tool       |
| `q`                   | Quit                          |
| `Ctrl+C`              | Quit                          |

Clicking a card opens it too. On narrow terminals the cards stack and scroll
to keep the selection visible.

## Tasks

Add tasks, set priorities, complete them, and clear finished work. Tasks are
saved automatically after every change. Press `Esc` to go back home.

### While adding a task

| Key      | Action                             |
| -------- | ---------------------------------- |
| `Enter`  | Add the task                       |
| `Tab`    | Switch to the task list            |
| `Ctrl+P` | Cycle priority for the next task   |
| `Esc`    | Clear the draft, or go home        |
| `Ctrl+C` | Quit                               |

### While managing tasks

| Key             | Action                               |
| --------------- | ------------------------------------ |
| `↑` / `↓`       | Move selection (`k` / `j` also work) |
| `Space`/`Enter` | Toggle completed                     |
| `1` / `2` / `3` | Set high / medium / low priority     |
| `p`             | Cycle priority                       |
| `d`             | Delete the selected task             |
| `c`             | Clear all completed tasks            |
| `a` / `i`       | Focus the new-task input             |
| `Tab`           | Focus the new-task input             |
| `Esc`           | Back to the home screen              |
| `q`             | Quit                                 |

## Timer

Countdown timer with these presets: `1`, `3`, `5`, `10`, `15`, `25`, `45`,
and `60` minutes. The timer keeps counting while you browse other pages, and
the home card shows the time remaining.

| Key             | Action                                  |
| --------------- | --------------------------------------- |
| `Enter`/`Space` | Start or pause                          |
| `↑` / `↓`       | Previous / next preset                  |
| `1`–`8`         | Pick a preset directly                  |
| `-` / `+`       | Nudge the duration by one minute        |
| `r`             | Reset to the selected duration          |
| `Esc`           | Back to the home screen                 |
| `q`             | Quit                                    |

The duration can only be changed while the timer is paused or idle.

## Stopwatch

Counts up with centisecond precision and records lap splits. Like the timer,
it keeps running when you leave the page.

| Key             | Action                   |
| --------------- | ------------------------ |
| `Enter`/`Space` | Start or pause           |
| `l`             | Record a lap             |
| `r`             | Reset the stopwatch      |
| `Esc`           | Back to the home screen  |
| `q`             | Quit                     |

## Data storage

Tasks live in `~/.psn-cli/tasks.json` by default. The format is plain JSON, so
you can inspect or back it up by hand:

```json
[
  {
    "id": "3f1c...",
    "title": "Write the release notes",
    "completed": false,
    "priority": "high",
    "createdAt": "2026-12-12T00:00:00.000Z"
  }
]
```

Set `PSN_CLI_TASKS_FILE` to use a different location:

```bash
PSN_CLI_TASKS_FILE=/tmp/tasks.json bun start
```

Timer and stopwatch state is in memory and resets when the app quits.

## Scripts

```bash
bun start       # run the app
bun dev         # run with file watching
bun test        # run unit tests
bun run typecheck
```

## Project structure

```
src/
  index.tsx          app bootstrap and renderer lifecycle
  App.tsx            page router, shared timer/stopwatch state, persistence
  screens/
    HomeScreen.tsx   feature cards and live stats
    TasksScreen.tsx  task manager UI and keyboard handling
    TimerScreen.tsx  countdown timer page
    StopwatchScreen.tsx  stopwatch and laps page
  components/
    Layout.tsx       shared window chrome, header, and footer
  hooks/
    useTimer.ts      timer state machine
    useStopwatch.ts  stopwatch state and laps
    useTick.ts       interval-based repaint hook
  time.ts            time formatting and timer presets
  tasks.ts           task creation, sorting, and mutations
  storage.ts         JSON load/save with atomic writes
  theme.ts           shared colors
  types.ts           Task, Priority, and ScreenId types
  *.test.ts          Bun unit tests
```
