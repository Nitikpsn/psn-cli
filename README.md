# **PSN CLI**

<img align="right" src="https://hackatime.hackclub.com/api/v1/badge/U0A65ABPVHV/repo/Nitikpsn/psn-cli" alt="hackatime">

![typescript](https://img.shields.io/badge/typescript-3178C6?logo=typescript&logoColor=white) ![react](https://img.shields.io/badge/react-61DAFB?logo=react&logoColor=black) ![bun](https://img.shields.io/badge/bun-FBF0DF?logo=bun&logoColor=black) ![opentui](https://img.shields.io/badge/opentui-181717?logo=terminal&logoColor=white) ![json](https://img.shields.io/badge/json-000000?logo=json&logoColor=white) ![git](https://img.shields.io/badge/git-F05032?logo=git&logoColor=white)

## code repo

https://github.com/Nitikpsn/psn-cli

## playable link

linux mac wsl

```sh
curl -fsSL https://raw.githubusercontent.com/Nitikpsn/psn-cli/main/install.sh | sh
```

windows powershell

```powershell
irm https://raw.githubusercontent.com/Nitikpsn/psn-cli/main/install.ps1 | iex
```

it installs bun for you then builds on your machine

## screenshots

<table>
  <tr>
    <td align="center"><img src="screenshots/home-window.png" width="480" alt="psn cli home"><br><b>home</b></td>
    <td align="center"><img src="screenshots/tasks-window.png" width="480" alt="psn cli tasks"><br><b>tasks</b></td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/timer-window.png" width="480" alt="psn cli timer"><br><b>timer</b></td>
    <td align="center"><img src="screenshots/stopwatch-window.png" width="480" alt="psn cli stopwatch"><br><b>stopwatch</b></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="screenshots/larp-window.png" width="760" alt="psn cli LARP"><br><b>LARP</b></td>
  </tr>
</table>

## hackatime projects

just psn cli right now

## ai declaration

i used opencode for the install scripts and this readme
the app and the tests are mine

## what it does

home screen with all the tools
tasks with priorities and checkboxes
countdown timer with presets
stopwatch with laps
LARP desktop
tasks save to a plain file
nothing phones home

## what you need

bun 1.3.14 to build it
a terminal to run it

## from source

```bash
bun install
bun start
```

## how to use

| screen     | key                            | does                                        |
| ---------- | ------------------------------ | ------------------------------------------- |
| anywhere   | `q` `Ctrl+C`                   | quit                                        |
| anywhere   | `Esc`                          | back to home                                |
| home       | arrows or `h` `j` `k` `l`      | move between cards                          |
| home       | `Enter` `Space`                | open the selected tool                      |
| home       | `1` `2` `3` `4`                | jump to tasks timer stopwatch LARP          |
| tasks      | `a` `i` `Tab`                  | focus the new task input                    |
| tasks      | `Enter`                        | add the task                                |
| tasks      | `Ctrl+P`                       | cycle next priority                         |
| tasks      | arrows or `k` `j`              | move through the list                       |
| tasks      | `Space` `Enter`                | check a task on or off                      |
| tasks      | `1` `2` `3`                    | high medium low priority                    |
| tasks      | `p`                            | cycle selected priority                     |
| tasks      | `d`                            | delete selected task                       |
| tasks      | `c`                            | clear completed tasks                       |
| tasks      | `Esc`                          | clear draft or go home                      |
| timer      | `Enter` `Space`                | start or pause                              |
| timer      | `↑` `↓`                        | previous or next preset                     |
| timer      | `1` to `8`                     | 1 3 5 10 15 25 45 60 minutes               |
| timer      | `-` `+`                        | nudge a minute when paused                  |
| timer      | `r`                            | reset to selected length                    |
| stopwatch  | `Enter` `Space`                | start or pause                              |
| stopwatch  | `l`                            | record a lap                                |
| stopwatch  | `r`                            | reset                                       |
| LARP       | `Enter` `Space`                | pause or resume ticks                       |
| LARP       | `r`                            | reroll the system                           |

## where your stuff goes

tasks live in `~/.psn-cli/tasks.json`

```json
[
  {
    "id": "3f1c8b2a4d6e4a1b9c7f2e5a8b0d3f61",
    "title": "Write the release notes",
    "completed": false,
    "priority": "high",
    "createdAt": "2026-12-12T00:00:00.000Z"
  }
]
```

move them with `PSN_CLI_TASKS_FILE=/tmp/tasks.json bun start`

## commands i use

```bash
bun start
bun dev
bun test
bun run typecheck
bun run screenshots
```

## where stuff lives

```
src/
  index.tsx          starts the app
  App.tsx            page switching shared timer stopwatch LARP and saving tasks
  screens/
    HomeScreen.tsx   tool cards and live stats
    TasksScreen.tsx  task list and keyboard handling
    TimerScreen.tsx  countdown page
    StopwatchScreen.tsx  stopwatch and laps
    LarpScreen.tsx   LARP desktop
  components/
    Layout.tsx       header footer and window framing
  hooks/
    useTimer.ts      timer state machine
    useStopwatch.ts  stopwatch and laps state
    useLarp.ts       fake system tick loop
    useTick.ts       repaint hook
  time.ts            time formatting and presets
  tasks.ts           task creation sorting and changes
  larp.ts            fake system htop rows and bars
  storage.ts         json load and save
  theme.ts           colors
  types.ts           Task Priority ScreenId types
  *.test.ts          bun tests
scripts/
  screenshots.tsx    renders every page offscreen
  render_screenshots.py  paints those frames into the readme pngs
```
