import type { FollowUp, InboundRef, SentMail } from "./types";

const DAY_MS = 86_400_000;

export interface FollowUpOptions {
  me: string;
  waitDays?: number; // nudge after this many days with no reply (default 2)
  now?: Date;
}

/**
 * A sent message is "awaiting reply" when nobody other than the user has written
 * in the same conversation after it was sent, and it has waited at least `waitDays`.
 * Only the latest sent message per conversation is considered.
 */
export function findAwaitingReplies(sent: SentMail[], inbound: InboundRef[], opts: FollowUpOptions): FollowUp[] {
  const me = opts.me.toLowerCase();
  const now = (opts.now ?? new Date()).getTime();
  const waitMs = (opts.waitDays ?? 2) * DAY_MS;

  // Latest sent message per conversation
  const latestSent = new Map<string, SentMail>();
  for (const s of sent) {
    const external = s.toRecipients.some((r) => r.address.toLowerCase() !== me);
    if (!external) continue;
    const prev = latestSent.get(s.conversationId);
    if (!prev || Date.parse(s.sentDateTime) > Date.parse(prev.sentDateTime)) latestSent.set(s.conversationId, s);
  }

  // Latest reply from someone else per conversation
  const latestReply = new Map<string, number>();
  for (const m of inbound) {
    if (m.from.address.toLowerCase() === me) continue;
    const t = Date.parse(m.receivedDateTime);
    if (t > (latestReply.get(m.conversationId) ?? 0)) latestReply.set(m.conversationId, t);
  }

  const result: FollowUp[] = [];
  for (const s of latestSent.values()) {
    const sentAt = Date.parse(s.sentDateTime);
    if ((latestReply.get(s.conversationId) ?? 0) > sentAt) continue;
    const waited = now - sentAt;
    if (waited < waitMs) continue;
    result.push({ sent: s, daysWaiting: Math.floor(waited / DAY_MS) });
  }
  return result.sort((a, b) => b.daysWaiting - a.daysWaiting);
}

export function nudgeBody(f: FollowUp, senderFirstName = ""): string {
  const names = f.sent.toRecipients.map((r) => r.name.split(" ")[0]).filter(Boolean);
  const greeting = names.length === 1 ? `Hi ${names[0]},` : "Hi all,";
  return [
    greeting,
    "",
    `Just bringing this back to the top of your inbox — any update on "${f.sent.subject}"?`,
    "",
    "Thanks,",
    senderFirstName,
  ].join("\n");
}
