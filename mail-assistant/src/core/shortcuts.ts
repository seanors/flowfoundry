export type Command =
  | "next"
  | "prev"
  | "open"
  | "archive"
  | "undo"
  | "snooze"
  | "flag"
  | "summarize"
  | "reply"
  | "actions"
  | "dashboard"
  | "followups"
  | "refresh"
  | "help"
  | `bucket:${number}`;

export const SHORTCUTS: { keys: string; command: Command; label: string }[] = [
  { keys: "j", command: "next", label: "Next email" },
  { keys: "k", command: "prev", label: "Previous email" },
  { keys: "Enter", command: "open", label: "Open email" },
  { keys: "e", command: "archive", label: "Archive (done)" },
  { keys: "h", command: "snooze", label: "Snooze until tomorrow 8am" },
  { keys: "z", command: "undo", label: "Undo last archive/snooze" },
  { keys: "f", command: "flag", label: "Flag / unflag" },
  { keys: "s", command: "summarize", label: "Copilot: summarize" },
  { keys: "r", command: "reply", label: "Copilot: draft reply" },
  { keys: "a", command: "actions", label: "Copilot: action items" },
  { keys: "d", command: "dashboard", label: "Copilot: Dashboard row (then reply \"sync\")" },
  { keys: "w", command: "followups", label: "Waiting for reply" },
  { keys: "g", command: "refresh", label: "Refresh" },
  { keys: "?", command: "help", label: "Show shortcuts" },
];

export function commandForKey(e: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">): Command | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  if (/^[1-5]$/.test(e.key)) return `bucket:${Number(e.key) - 1}`;
  if (e.key === "ArrowDown") return "next";
  if (e.key === "ArrowUp") return "prev";
  return SHORTCUTS.find((s) => s.keys === e.key)?.command ?? null;
}

export function isTypingTarget(el: EventTarget | null): boolean {
  if (!el || !(el as HTMLElement).tagName) return false;
  const h = el as HTMLElement;
  return h.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(h.tagName);
}

/** Tomorrow at 08:00 local time. */
export function tomorrowMorning(now = new Date()): Date {
  const d = new Date(now);
  d.setDate(d.getDate() + 1);
  d.setHours(8, 0, 0, 0);
  return d;
}
