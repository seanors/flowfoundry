import type { Bucket, MailSummary, TriageConfig, TriageResult } from "./types";

/**
 * Deterministic, on-device triage. No mail content leaves the client for this step:
 * it is fast (Superhuman-style split inbox) and needs no AI call. Copilot handles
 * the language-heavy work (summaries, drafts) on top of it.
 */

const CALENDAR_SUBJECT = /^(accepted|declined|tentative|tentatively accepted|invitation|updated invitation|canceled|cancelled|new time proposed)\b/i;
const NOTIFICATION_SENDER = /(no-?reply|do-?not-?reply|notifications?|alerts?|mailer-daemon|postmaster|automated|system)@/i;
const NEWSLETTER_SENDER = /(newsletter|news|digest|marketing|updates|info|hello|events)@/i;
const ASK_PATTERN = /\?|\b(can you|could you|would you|please|need you to|let me know|your (input|thoughts|approval|review)|action required|asap)\b/i;
const DEADLINE_PATTERN = /\b(eod|end of day|by (mon|tues|wednes|thurs|fri|satur|sun)day|by tomorrow|today|deadline|due|urgent|time[- ]sensitive)\b/i;

export const IMPORTANT_THRESHOLD = 30;

function lower(s: string | undefined): string {
  return (s ?? "").toLowerCase();
}

function domainOf(address: string): string {
  const at = address.lastIndexOf("@");
  return at >= 0 ? lower(address.slice(at + 1)) : "";
}

export function isVip(address: string, vips: string[]): boolean {
  const a = lower(address);
  return vips.some((v) => {
    const vv = lower(v.trim());
    if (!vv) return false;
    return vv.startsWith("@") ? a.endsWith(vv) : a === vv;
  });
}

function header(mail: MailSummary, name: string): string | undefined {
  return mail.internetMessageHeaders?.find((h) => lower(h.name) === lower(name))?.value;
}

export function triage(mail: MailSummary, cfg: TriageConfig): TriageResult {
  const reasons: string[] = [];
  const from = lower(mail.from.address);
  const me = lower(cfg.me);
  const text = `${mail.subject}\n${mail.bodyPreview}`;

  // 1. Calendar traffic
  if ((mail.meetingMessageType && mail.meetingMessageType !== "none") || CALENDAR_SUBJECT.test(mail.subject)) {
    return { bucket: "calendar", score: 0, reasons: ["Meeting message"] };
  }

  const vip = isVip(from, cfg.vipSenders);

  // 2. Bulk mail (VIPs never get demoted)
  if (!vip) {
    const precedence = lower(header(mail, "Precedence"));
    const autoSubmitted = lower(header(mail, "Auto-Submitted"));
    if (NOTIFICATION_SENDER.test(from) || (autoSubmitted && autoSubmitted !== "no")) {
      return { bucket: "notifications", score: 0, reasons: ["Automated sender"] };
    }
    if (header(mail, "List-Unsubscribe") || precedence === "bulk" || precedence === "list" || NEWSLETTER_SENDER.test(from)) {
      return { bucket: "newsletters", score: 0, reasons: ["Mailing list / newsletter"] };
    }
  }

  // 3. Score person-to-person mail
  let score = 0;
  const add = (n: number, why: string) => {
    score += n;
    reasons.push(why);
  };

  if (vip) add(50, "VIP sender");
  const toMe = mail.toRecipients.some((r) => lower(r.address) === me);
  const ccMe = mail.ccRecipients.some((r) => lower(r.address) === me);
  if (toMe) add(mail.toRecipients.length <= 3 ? 20 : 10, "Sent to you");
  else if (ccMe) add(5, "You're CC'd");
  if (cfg.internalDomains.map(lower).includes(domainOf(from))) add(10, "Internal colleague");
  if (mail.importance === "high") add(15, "Marked high importance");
  if (ASK_PATTERN.test(text)) add(15, "Contains a request or question");
  if (DEADLINE_PATTERN.test(text)) add(15, "Mentions a deadline");
  if (mail.flagged) add(20, "Flagged");
  if (!mail.isRead) add(5, "Unread");

  const bucket: Bucket = score >= IMPORTANT_THRESHOLD ? "important" : "other";
  return { bucket, score, reasons };
}

export function triageAll(mails: MailSummary[], cfg: TriageConfig): Map<string, TriageResult> {
  return new Map(mails.map((m) => [m.id, triage(m, cfg)]));
}
