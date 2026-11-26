import type { Address, InboundRef, MailSummary, SentMail } from "../core/types";

/** Everything the UI needs from a mailbox. Implemented by Graph (real) and Mock (demo). */
export interface MailSource {
  readonly kind: "graph" | "mock";
  me(): Promise<Address>;
  inbox(top?: number): Promise<MailSummary[]>;
  sentSince(sinceIso: string): Promise<SentMail[]>;
  inboundSince(sinceIso: string): Promise<InboundRef[]>;
  archive(id: string): Promise<void>;
  snooze(id: string, until: Date): Promise<void>;
  /** Moves snoozed messages whose time has come back to the Inbox. Returns how many. */
  unsnoozeDue(now?: Date): Promise<number>;
  setFlag(id: string, flagged: boolean): Promise<void>;
}
