import type { Address, InboundRef, MailSummary, SentMail } from "../core/types";

/** Everything the UI needs from a mailbox. Implemented by Graph (real) and Mock (demo). */
export interface MailSource {
  readonly kind: "graph" | "mock";
  me(): Promise<Address>;
  inbox(top?: number): Promise<MailSummary[]>;
  sentSince(sinceIso: string): Promise<SentMail[]>;
  inboundSince(sinceIso: string): Promise<InboundRef[]>;
  /** Each move returns the message's new id (Exchange changes ids across folders). */
  archive(id: string): Promise<string>;
  snooze(id: string, until: Date): Promise<string>;
  /** Moves a message back to the Inbox (used by Undo). */
  restore(id: string): Promise<void>;
  /** Moves snoozed messages whose time has come back to the Inbox. Returns how many. */
  unsnoozeDue(now?: Date): Promise<number>;
  setFlag(id: string, flagged: boolean): Promise<void>;
}
