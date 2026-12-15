# psn-cli

**description:** a little productivity app that lives in your terminal. it's a
todo list, a timer, a stopwatch, and a fake arch desktop all in one. no accounts,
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
    <td colspan="2" align="center"><img src="screenshots/larp-window.png" width="760" alt="psn-cli larp"><br><b>larp</b></td>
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
- larp desktop with fake neofetch, btop bars, htop processes, and dmesg spam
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

## home

this is where you start. arrows or h/j/k/l to move, enter to open something. every
card shows what's happening — tasks left, time on the timer, stopwatch time,
whether larp is running — so you can see it while you're somewhere else. if your
terminal is at least 76 columns wide, there's a preview of the selected tool on
the right. smaller than that, the list just fills the screen.

| key                   | does                          |
| --------------------- | ----------------------------- |
| `↑` / `↓` / `←` / `→` | move between cards            |
| `h` / `j` / `k` / `l` | move between cards (vim keys) |
| `Enter` / `Space`     | open the selected tool        |
| `1` / `2` / `3` / `4` | jump straight to a tool       |
| `q`                   | quit                          |
| `Ctrl+C`              | quit                          |

you can click a row too.

## tasks

type a task, pick a priority, hit enter. space or enter checks one off, `c`
clears all the finished ones. saves itself after every change so you never have
to think about it. `Esc` goes home.

### adding a task

| key      | does                           |
| -------- | ------------------------------ |
| `Enter`  | add the task                   |
| `Tab`    | switch to the task list        |
| `Ctrl+P` | cycle priority for the next one |
| `Esc`    | clear the draft, or go home    |
| `Ctrl+C` | quit                           |

### messing with tasks

| key             | does                              |
| --------------- | --------------------------------- |
| `↑` / `↓`       | move selection (`k` / `j` work)   |
| `Space`/`Enter` | toggle done                       |
| `1` / `2` / `3` | high / medium / low priority      |
| `p`             | cycle priority                    |
| `d`             | delete the selected task          |
| `c`             | clear all completed tasks         |
| `a` / `i`       | focus the new-task input          |
| `Tab`           | focus the new-task input          |
| `Esc`           | back home                         |
| `q`             | quit                              |

## timer

countdown with presets: `1`, `3`, `5`, `10`, `15`, `25`, `45`, and `60` minutes.
it keeps counting while you're on other pages and the home card shows what's
left. you can only change the length when it's paused or idle.

| key             | does                          |
| --------------- | ----------------------------- |
| `Enter`/`Space` | start or pause                |
| `↑` / `↓`       | previous / next preset        |
| `1`–`8`         | pick a preset directly        |
| `-` / `+`       | nudge by one minute           |
| `r`             | reset to the selected length  |
| `Esc`           | back home                     |
| `q`             | quit                          |

## stopwatch

counts up to hundredths of a second and records lap splits. like the timer, it
keeps going when you leave the page.

| key             | does               |
| --------------- | ------------------ |
| `Enter`/`Space` | start or pause     |
| `l`             | record a lap       |
| `r`             | reset the stopwatch |
| `Esc`           | back home          |
| `q`             | quit               |

## larp

a fake arch desktop for screenshots. none of it is real — a random walk makes
up cpu cores, memory, disk, network, fake htop processes, and dmesg lines.
nothing saves and no real machine gets hurt. `r` rerolls the whole system.

| key             | does                      |
| --------------- | ------------------------- |
| `Enter`/`Space` | pause or resume the ticks |
| `r`             | reroll with a fresh system |
| `Esc`           | back home                 |
| `q`             | quit                      |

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
    LarpScreen.tsx   fake linux desktop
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
