```text
┌───────────────────────────────────────────────────────────────┐
│  ▸ psn / cli                                                  │
│  ────────────────────────────────────────                     │
│  tasks · timer · stopwatch · LARP                             │
└───────────────────────────────────────────────────────────────┘
```

**description:** a little productivity app that lives in your terminal. it's a
todo list, a timer, a stopwatch, and a LARP desktop all in one. no accounts,
no cloud, no database — your stuff just stays on your machine.

## code repo

https://github.com/Nitikpsn/psn-cli

## playable link

linux / mac / wsl:

```sh
curl -fsSL https://raw.githubusercontent.com/Nitikpsn/psn-cli/main/install.sh | sh
```

windows, in powershell:

```powershell
irm https://raw.githubusercontent.com/Nitikpsn/psn-cli/main/install.ps1 | iex
```

it installs bun if you don't have it, grabs the source, and compiles the binary
on your own machine. that's the trick — opentui needs its native library baked
in, so a binary built somewhere else comes out broken. binary lands in
`~/.local/bin` (`%LOCALAPPDATA%\psn-cli\bin` on windows). change that with
`PSN_CLI_PREFIX`, or pick a version with `PSN_CLI_REF`.

## screenshots

<table>
  <tr>
    <td align="center"><img src="screenshots/home-window.png" width="480" alt="psn-cli home"><br><b>home</b></td>
    <td align="center"><img src="screenshots/tasks-window.png" width="480" alt="psn-cli tasks"><br><b>tasks</b></td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/timer-window.png" width="480" alt="psn-cli timer"><br><b>timer</b></td>
    <td align="center"><img src="screenshots/stopwatch-window.png" width="480" alt="psn-cli stopwatch"><br><b>stopwatch</b></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="screenshots/larp-window.png" width="760" alt="psn-cli LARP"><br><b>LARP</b></td>
  </tr>
</table>

## hackatime projects

just psn-cli for now. that's the one i've been logging hours on — the tui, the
timers, the installer, all of it. if i build anything else, it'll go here.

## ai declaration

i used an ai assistant (opencode) while making this. it helped me write the
install scripts, work out why the compiled opentui binary kept breaking, and
clean up this readme. the app itself, the design, and the testing are mine, and i
read through everything it wrote before i kept it.

---

## what it does

- home screen with a list of the tools and what they're doing right now
- tasks with priorities, checkboxes, and a key to nuke the finished ones
- countdown timer with presets that keeps running when you're on other pages
- stopwatch with laps, also keeps running in the background
- LARP desktop with fake neofetch, btop bars, htop processes, and dmesg spam
- tasks save themselves to a plain file, no database stuff
- everything is keyboard-first and fits whatever size your terminal is
- nothing phones home

## what's inside

| thing       | why                              |
| ----------- | -------------------------------- |
| typescript  | stops me from shipping dumb bugs |
| opentui     | draws the terminal ui            |
| react       | screens and state                |
| bun         | runs it, installs stuff, tests   |
| json        | where tasks go                   |
| git         | obviously                        |

## what you need

- [bun](https://bun.sh/) 1.3.14+ only while installing or running from source
- the compiled binary needs nothing but a terminal (linux, macos, windows)

if you're on something weird, [opentui's support page](https://opentui.com/docs/getting-started/runtime-support/) has the details.

## from source

```bash
bun install
bun start
```

`bun dev` is the same thing but it restarts when you edit a file.

## how to use

same keys wherever you are unless the screen says otherwise. timer and stopwatch
keep going when you leave their page, and the home cards show what's left.

| screen     | key                            | does                                              |
| ---------- | ------------------------------ | ------------------------------------------------- |
| anywhere   | `q` / `Ctrl+C`                 | quit                                              |
| anywhere   | `Esc`                          | back to home                                      |
| home       | arrows or `h` `j` `k` `l`      | move between cards                                |
| home       | `Enter` / `Space`              | open the selected tool (clicking works too)       |
| home       | `1` `2` `3` `4`                | jump to tasks / timer / stopwatch / LARP          |
| tasks      | `a` / `i` / `Tab`              | focus the new-task input                          |
| tasks      | `Enter`                        | add the task                                      |
| tasks      | `Ctrl+P`                       | cycle priority for the next one                   |
| tasks      | arrows or `k` `j`              | move through the list                             |
| tasks      | `Space` / `Enter`              | check a task on or off                            |
| tasks      | `1` `2` `3`                    | high / medium / low priority                      |
| tasks      | `p`                            | cycle the selected task's priority                |
| tasks      | `d`                            | delete the selected task                          |
| tasks      | `c`                            | clear all completed tasks                         |
| tasks      | `Esc`                          | clear the draft, or go home                       |
| timer      | `Enter` / `Space`              | start or pause                                    |
| timer      | `↑` / `↓`                      | previous / next preset                            |
| timer      | `1`–`8`                        | 1, 3, 5, 10, 15, 25, 45 or 60 minutes             |
| timer      | `-` / `+`                      | nudge a minute (only when paused or idle)         |
| timer      | `r`                            | reset to the selected length                      |
| stopwatch  | `Enter` / `Space`              | start or pause                                    |
| stopwatch  | `l`                            | record a lap                                      |
| stopwatch  | `r`                            | reset                                             |
| LARP       | `Enter` / `Space`              | pause or resume the ticks                         |
| LARP       | `r`                            | reroll the whole system                           |

## where your stuff goes

tasks live in `~/.psn-cli/tasks.json`. it's just json, so you can open it and
look at it if you want:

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

want it somewhere else?

```bash
PSN_CLI_TASKS_FILE=/tmp/tasks.json bun start
```

timer and stopwatch forget everything when you quit. only tasks stick around.

## commands i use

```bash
bun start       # run it
bun dev         # run it and restart on edits
bun test        # run the tests
bun run typecheck
bun run screenshots  # redo the readme pics
```

## where stuff lives

```
src/
  index.tsx          starts the app
  App.tsx            page switching, shared timer/stopwatch/larp, saving tasks
  screens/
    HomeScreen.tsx   tool cards and live stats
    TasksScreen.tsx  task list and keyboard handling
    TimerScreen.tsx  countdown page
    StopwatchScreen.tsx  stopwatch and laps
    LarpScreen.tsx   LARP desktop
  components/
    Layout.tsx       header, footer, and window framing
  hooks/
    useTimer.ts      timer state machine
    useStopwatch.ts  stopwatch and laps state
    useLarp.ts       fake system tick loop
    useTick.ts       repaint hook
  time.ts            time formatting and presets
  tasks.ts           task creation, sorting, and changes
  larp.ts            fake system, htop rows, bars, dmesg lines
  storage.ts         json load/save
  theme.ts           colors
  types.ts           Task, Priority, ScreenId types
  *.test.ts          bun tests
scripts/
  screenshots.tsx    renders every page offscreen
  render_screenshots.py  paints those frames into the readme pngs
```
