import type { TriageConfig } from "../core/types";

export const ENTRA_CLIENT_ID: string = import.meta.env.VITE_ENTRA_CLIENT_ID ?? "";
export const ENTRA_TENANT_ID: string = import.meta.env.VITE_ENTRA_TENANT_ID ?? "organizations";

/**
 * Least-privilege delegated scopes. Deliberately NO Mail.Send: the add-in never sends
 * mail on its own; every outgoing message is opened in Outlook's compose window for
 * the user to review and send.
 */
export const GRAPH_SCOPES = ["User.Read", "Mail.ReadWrite"];

export interface Settings extends Omit<TriageConfig, "me"> {
  waitDays: number;
  lookbackDays: number;
  /** Clients whose engagement terms restrict AI use: addresses or @domains. */
  aiRestricted: string[];
}

export const DEFAULT_SETTINGS: Settings = {
  vipSenders: [],
  internalDomains: (import.meta.env.VITE_INTERNAL_DOMAINS ?? "bdo.com")
    .split(",")
    .map((d: string) => d.trim())
    .filter(Boolean),
  waitDays: 2,
  aiRestricted: [],
  lookbackDays: 14,
};

const KEY = "inboxflow.settings";

/** Settings live in the user's mailbox (Office roaming settings) — no external store. */
export function loadSettings(): Settings {
  try {
    const roaming = globalThis.Office?.context?.roamingSettings;
    const raw = roaming ? roaming.get(KEY) : localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...(typeof raw === "string" ? JSON.parse(raw) : raw) };
  } catch {
    /* fall through to defaults */
  }
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(s: Settings): Promise<void> {
  const roaming = globalThis.Office?.context?.roamingSettings;
  if (!roaming) {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
    return Promise.resolve();
  }
  roaming.set(KEY, s);
  return new Promise((resolve, reject) =>
    roaming.saveAsync((r) => (r.status === Office.AsyncResultStatus.Succeeded ? resolve() : reject(r.error))),
  );
}
