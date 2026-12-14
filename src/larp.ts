// the fake linux desktop behind the larp page. none of this is real lol.

export interface Process {
  pid: number;
  name: string;
  cpu: number;
  mem: number;
}

export interface System {
  seed: number;
  uptime: number;
  cores: number[];
  memUsed: number;
  diskUsed: number;
  net: number[];
  procs: Process[];
  log: string[];
}

export const KERNEL = "6.12.4-arch1-1";
export const CPU_NAME = "AMD Ryzen 5 5600X (6) @ 4.65GHz";
export const GPU_NAME = "AMD Radeon RX 6700 XT";
export const MEM_TOTAL = 16;
export const DISK_TOTAL = 512;
export const CORE_COUNT = 6;

// names stolen from my actual htop
const PROCS: Array<[string, number, number]> = [
  ["hyprland", 7, 2.1],
  ["kitty", 3, 0.9],
  ["firefox", 18, 6.4],
  ["code", 12, 4.2],
  ["discord", 6, 2.7],
  ["spotify", 4, 1.4],
  ["waybar", 1, 0.3],
  ["pipewire", 1, 0.5],
  ["steam", 9, 3.1],
  ["mpv", 6, 1.8],
  ["node", 4, 1.1],
  ["python3", 2, 0.8],
];

const LOG_LINES = [
  "wlan0: link up (3c:37:86:1f:aa:02)",
  "iwlwifi: microcode SW error, restarting",
  "amdgpu: ring gfx timeout, soft recovered",
  "usb 1-2: new device (xhci_hcd)",
  "EXT4-fs (nvme0n1p2): mounted rw",
  "systemd[1]: Started Network Manager.",
  "hyprland: monitor HDMI-A-1 added",
  "pipewire: sample rate -> 48000 Hz",
  "bluetooth: hci0 firmware loaded",
  "nvidia: module verification failed (taint)",
  "kcache: cachefilesd started (100 files)",
  "audit: apparmor DENIED (firefox)",
];

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function pick(list: string[], random: () => number): string {
  return list[Math.floor(random() * list.length)] ?? list[0] ?? "";
}

function logLine(random: () => number, uptime: number): string {
  const stamp = uptime.toFixed(2).padStart(9, " ");
  return `[${stamp}] ${pick(LOG_LINES, random)}`;
}

export function createSystem(seed = Date.now() % 1_000_000): System {
  const random = mulberry32(seed);
  const now = 3 * 86400 + random() * 4 * 86400;

  return {
    seed,
    uptime: Math.floor(now),
    cores: Array.from({ length: CORE_COUNT }, () => 8 + random() * 70),
    memUsed: 5 + random() * 5,
    diskUsed: 180 + random() * 140,
    net: Array.from({ length: 48 }, () => random() * 900),
    procs: PROCS.map(([name, cpu, mem], index) => ({
      pid: 300 + index * 137 + Math.floor(random() * 90),
      name,
      cpu: cpu + (random() - 0.5) * 4,
      mem: mem + (random() - 0.5) * 0.6,
    })),
    log: Array.from({ length: 14 }, (_, index) =>
      logLine(random, now - (14 - index) * 6),
    ),
  };
}

// one tick = 1.5 fake seconds
export function tickSystem(system: System, random = Math.random): System {
  const cores = system.cores.map((core) =>
    clamp(core + (random() - 0.5) * 18, 2, 100),
  );
  const lastNet = system.net[system.net.length - 1] ?? 100;
  const net = [
    ...system.net.slice(1),
    clamp(lastNet + (random() - 0.5) * 260, 0, 1200),
  ];
  const procs = system.procs.map((proc) => ({
    ...proc,
    cpu: clamp(proc.cpu + (random() - 0.5) * 5, 0, 99),
    mem: clamp(proc.mem + (random() - 0.5) * 0.3, 0.1, 12),
  }));
  const uptime = system.uptime + 1.5;
  const log =
    random() < 0.3
      ? [...system.log.slice(1), logLine(random, uptime)]
      : system.log;

  return {
    ...system,
    uptime,
    cores,
    net,
    procs,
    log,
    memUsed: clamp(system.memUsed + (random() - 0.5) * 0.4, 2, 15),
  };
}

export function cpuUsage(system: System): number {
  const total = system.cores.reduce((sum, core) => sum + core, 0);
  return total / (system.cores.length || 1);
}

export function memUsage(system: System): number {
  return (system.memUsed / MEM_TOTAL) * 100;
}

export function diskUsage(system: System): number {
  return (system.diskUsed / DISK_TOTAL) * 100;
}

export function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

// ██████░░░░ style bar
export function makeBar(percent: number, width: number): string {
  const filled = Math.round((clamp(percent, 0, 100) / 100) * width);
  return "█".repeat(filled) + "░".repeat(Math.max(0, width - filled));
}

export function sparkline(values: number[], width: number): string {
  const blocks = "▁▂▃▄▅▆▇█";
  const slice = values.slice(-Math.max(1, width));

  if (slice.length === 0) return "";

  const min = Math.min(...slice);
  const max = Math.max(...slice);
  const range = max - min || 1;

  return slice
    .map((value) => {
      const level = Math.round(((value - min) / range) * (blocks.length - 1));
      return blocks[clamp(level, 0, blocks.length - 1)];
    })
    .join("");
}

export function topProcs(system: System, count: number): Process[] {
  return [...system.procs].sort((a, b) => b.cpu - a.cpu).slice(0, count);
}

export function neofetchLines(system: System): Array<[string, string]> {
  return [
    ["user@arch", ""],
    ["OS", "Arch Linux x86_64"],
    ["Kernel", KERNEL],
    ["WM", "Hyprland (wayland)"],
    ["Shell", "zsh 5.9"],
    ["Terminal", "kitty 0.37.0"],
    ["CPU", CPU_NAME],
    ["GPU", GPU_NAME],
    ["Memory", `${system.memUsed.toFixed(1)}G / ${MEM_TOTAL}G`],
    ["Disk", `${Math.round(system.diskUsed)}G / ${DISK_TOTAL}G`],
    ["Packages", "1337 (pacman), 42 (aur)"],
    ["Uptime", formatUptime(system.uptime)],
    ["Theme", "monochrome, obviously"],
  ];
}

// little tux, hand-copied from some forum in 2009
export const TUX = [
  "        .--.",
  "       |o_o |",
  "       |:_/ |",
  "      //   \\ \\",
  "     (|     | )",
  "    /'\\_   _/`\\",
  "    \\___)=(___/",
];
