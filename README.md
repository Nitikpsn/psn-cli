# psn-cli

A keyboard-driven productivity suite for the terminal, built with OpenTUI,
React, TypeScript, and Bun. It opens on a home screen with feature cards and
live stats, and saves everything locally.

![psn-cli home](screenshots/home-window.png)
![psn-cli tasks](screenshots/tasks-window.png)
![psn-cli timer](screenshots/timer-window.png)
![psn-cli stopwatch](screenshots/stopwatch-window.png)
![psn-cli larp](screenshots/larp-window.png)

---

## Try it

Prebuilt Linux x64 binary. No build step, no Bun needed:

```bash
curl -L -o psn-cli https://github.com/Nitikpsn/psn-cli/releases/download/v0.1.0/psn-cli-linux-x64
chmod +x psn-cli
./psn-cli
```

Or get it from the [v0.1.0 release page](https://github.com/Nitikpsn/psn-cli/releases/tag/v0.1.0).

## Features

- Home screen with a tool list and live stats
- Tasks with priorities, completion, and one-key clearing
- Countdown timer with presets that keeps running on other pages
- Stopwatch with laps that also keeps running in the background
- LARP desktop with fake neofetch, btop bars, htop processes, and dmesg logs
- Automatic local persistence with atomic JSON writes
- Keyboard-first UI with a responsive layout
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

- [Bun](https://bun.sh/) 1.3.14 or later, only for running from source
- The prebuilt binary needs just a Linux x64 terminal

See the [OpenTUI runtime support documentation](https://opentui.com/docs/getting-started/runtime-support/) for platform requirements.

## Running from source

```bash
bun install
bun start
```

Use `bun dev` to run with file watching.

## The home screen

The app starts on **Home**, a list of tools: Tasks, Timer, Stopwatch, and LARP.
Each row shows its live state — task counts, remaining time, elapsed time, or
whether LARP is running — so activity stays visible while the tools are open in
the background. On terminals at least 76 columns wide, a preview pane shows the
selected tool.

| Key                   | Action                        |
| --------------------- | ----------------------------- |
| `↑` / `↓` / `←` / `→` | Move between cards            |
| `h` / `j` / `k` / `l` | Move between cards (vim keys) |
| `Enter` / `Space`     | Open the selected tool        |
| `1` / `2` / `3` / `4` | Jump straight to a tool       |
| `q`                   | Quit                          |
| `Ctrl+C`              | Quit                          |

Clicking a row opens it too. Below 76 columns the preview hides and the list
fills the screen.

## Tasks

Add tasks, set priorities, complete them, and clear finished work. Tasks are
saved automatically after every change. Press `Esc` to go home.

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

## LARP

A fake Arch desktop for posting screenshots. There is no real system behind
it: a random walk drives CPU cores, memory, disk, network, the htop process
list, and the dmesg feed. Nothing is saved, and no real machine is harmed.

| Key             | Action                       |
| --------------- | ---------------------------- |
| `Enter`/`Space` | Pause or resume the updates  |
| `r`             | Reroll with a fresh system   |
| `Esc`           | Back to the home screen      |
| `q`             | Quit                         |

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
bun run screenshots  # regenerate the README screenshots
```

## Project structure

```
src/
  index.tsx          app bootstrap and renderer lifecycle
  App.tsx            page router, shared timer/stopwatch/larp state, persistence
  screens/
    HomeScreen.tsx   feature cards and live stats
    TasksScreen.tsx  task manager UI and keyboard handling
    TimerScreen.tsx  countdown timer page
    StopwatchScreen.tsx  stopwatch and laps page
    LarpScreen.tsx   fake linux desktop page
  components/
    Layout.tsx       shared window chrome, header, and footer
  hooks/
    useTimer.ts      timer state machine
    useStopwatch.ts  stopwatch state and laps
    useLarp.ts       fake system tick loop
    useTick.ts       interval-based repaint hook
  time.ts            time formatting and timer presets
  tasks.ts           task creation, sorting, and mutations
  larp.ts            fake system, htop rows, bars, and dmesg lines
  storage.ts         JSON load/save with atomic writes
  theme.ts           shared colors
  types.ts           Task, Priority, and ScreenId types
  *.test.ts          Bun unit tests
scripts/
  screenshots.tsx    renders every page offscreen
  render_screenshots.py  paints those frames into the README pngs
```
