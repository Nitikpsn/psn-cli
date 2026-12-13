# psn-cli

A keyboard-driven task manager for the terminal, built with OpenTUI, React,
TypeScript, and Bun. Tasks are saved locally as JSON — no database or API
required.

## Features

- Add and delete tasks
- Mark tasks completed (and reopen them)
- Clear all completed tasks at once
- Set priorities: high, medium, low
- Automatic sorting: open tasks first, then by priority
- Local persistence with atomic JSON writes
- Keyboard-first UI with a scrollable task list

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

## Your first task

1. Run `bun start`.
2. Type a task in the **Add a task** box and press `Enter`.
3. Press `Tab` to move to the list.
4. Use the arrow keys to pick a task, then press `Space` to complete it.

That is all you need to get started. The rest of the shortcuts are below.

## Keyboard shortcuts

### While adding a task

| Key           | Action                             |
| ------------- | ---------------------------------- |
| `Enter`       | Add the task                       |
| `Tab`         | Switch to the task list            |
| `Ctrl+P`      | Cycle priority for the next task   |
| `Esc`         | Clear the draft, or focus the list |
| `Ctrl+C`      | Quit                               |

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
| `Tab` / `Esc`   | Focus the new-task input             |
| `q`             | Quit                                 |

Tasks are saved automatically after every change.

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
  index.tsx        app bootstrap and renderer lifecycle
  App.tsx          task manager UI and keyboard handling
  tasks.ts         task creation, sorting, and mutations
  storage.ts       JSON load/save with atomic writes
  types.ts         Task and Priority types
  *.test.ts        Bun unit tests
```

