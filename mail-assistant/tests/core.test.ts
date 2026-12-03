import { describe, expect, it } from "vitest";
import { extractActionItems } from "../src/core/actionItems";
import { dashboardRowPrompt, draftReplyPrompt, summarizePrompt } from "../src/core/copilotPrompts";
import { findAwaitingReplies, nudgeBody } from "../src/core/followups";
import { commandForKey, tomorrowMorning } from "../src/core/shortcuts";
import { isVip, triage } from "../src/core/triage";
import type { MailSummary, SentMail, TriageConfig } from "../src/core/types";

const ME = "me@firm.com";
const cfg: TriageConfig = { me: ME, vipSenders: ["boss@firm.com", "@bigclient.com"], internalDomains: ["firm.com"] };

function mail(p: Partial<MailSummary>): MailSummary {
  return {
    id: "1",
    conversationId: "c1",
    subject: "Hello",
    from: { name: "X", address: "x@other.com" },
    toRecipients: [{ name: "Me", address: ME }],
    ccRecipients: [],
    receivedDateTime: new Date().toISOString(),
    bodyPreview: "",
    isRead: true,
    importance: "normal",
    hasAttachments: false,
    flagged: false,
    categories: [],
    ...p,
  };
}

describe("triage", () => {
  it("routes meeting responses to calendar", () => {
    expect(triage(mail({ subject: "Accepted: Sync" }), cfg).bucket).toBe("calendar");
    expect(triage(mail({ meetingMessageType: "meetingRequest" }), cfg).bucket).toBe("calendar");
  });

  it("routes automated senders to notifications", () => {
    expect(triage(mail({ from: { name: "Sys", address: "no-reply@tool.com" } }), cfg).bucket).toBe("notifications");
  });

  it("routes list mail to newsletters", () => {
    const m = mail({ internetMessageHeaders: [{ name: "List-Unsubscribe", value: "<mailto:x>" }] });
    expect(triage(m, cfg).bucket).toBe("newsletters");
  });

  it("never demotes a VIP, even from a list address", () => {
    const m = mail({ from: { name: "Client", address: "news@bigclient.com" } });
    expect(triage(m, cfg).bucket).toBe("important");
  });

  it("promotes a direct internal request", () => {
    const m = mail({ from: { name: "Peer", address: "peer@firm.com" }, bodyPreview: "Can you send this by Friday?" });
    const r = triage(m, cfg);
    expect(r.bucket).toBe("important");
    expect(r.reasons).toContain("Contains a request or question");
  });

  it("leaves FYI mail in other", () => {
    const m = mail({ toRecipients: [{ name: "All", address: "all@other.com" }], ccRecipients: [{ name: "Me", address: ME }] });
    expect(triage(m, cfg).bucket).toBe("other");
  });

  it("matches VIP domains and addresses case-insensitively", () => {
    expect(isVip("Boss@Firm.com", cfg.vipSenders)).toBe(true);
    expect(isVip("a@bigclient.com", cfg.vipSenders)).toBe(true);
    expect(isVip("a@notbigclient.org", cfg.vipSenders)).toBe(false);
  });
});

describe("follow-ups", () => {
  const now = new Date("2026-11-26T12:00:00Z");
  const sent = (id: string, conv: string, daysAgo: number, to = "them@x.com"): SentMail => ({
    id,
    conversationId: conv,
    subject: `S ${id}`,
    toRecipients: [{ name: "Pat Smith", address: to }],
    sentDateTime: new Date(now.getTime() - daysAgo * 86_400_000).toISOString(),
  });

  it("flags unanswered mail older than the wait window", () => {
    const r = findAwaitingReplies([sent("a", "c1", 3), sent("b", "c2", 1)], [], { me: ME, now });
    expect(r.map((f) => f.sent.id)).toEqual(["a"]);
    expect(r[0].daysWaiting).toBe(3);
  });

  it("ignores conversations with a later reply from someone else", () => {
    const reply = { conversationId: "c1", from: { name: "Pat", address: "them@x.com" }, receivedDateTime: now.toISOString() };
    expect(findAwaitingReplies([sent("a", "c1", 3)], [reply], { me: ME, now })).toEqual([]);
  });

  it("does not count my own messages as replies, and skips notes to self", () => {
    const mine = { conversationId: "c1", from: { name: "Me", address: ME }, receivedDateTime: now.toISOString() };
    expect(findAwaitingReplies([sent("a", "c1", 3)], [mine], { me: ME, now })).toHaveLength(1);
    expect(findAwaitingReplies([sent("b", "c2", 5, ME)], [], { me: ME, now })).toEqual([]);
  });

  it("writes a short nudge", () => {
    const [f] = findAwaitingReplies([sent("a", "c1", 3)], [], { me: ME, now });
    expect(nudgeBody(f, "Alex")).toMatch(/^Hi Pat,[\s\S]*"S a"[\s\S]*Alex$/);
  });
});

describe("action items", () => {
  it("extracts requests and due dates, ignoring quoted history", () => {
    const body = [
      "Hi Alex, thanks for the update.",
      "Can you review the engagement letter by Friday?",
      "Also please confirm the fee schedule before 12/15.",
      "Have a great weekend.",
      "On Mon, Jordan wrote:",
      "> Please send everything by tomorrow",
    ].join("\n");
    const items = extractActionItems(body);
    expect(items).toHaveLength(2);
    expect(items[0].due).toBe("Friday");
    expect(items[1].due).toBe("12/15");
  });
});

describe("prompts & shortcuts", () => {
  it("dashboard row prompt waits for sync and protects flow-owned fields", () => {
    const p = dashboardRowPrompt("Q4 filing");
    expect(p).toContain('"Q4 filing"');
    expect(p).toContain('reply "sync"');
    expect(p).toContain("never change Reply Status");
    expect(commandForKey({ key: "d", ctrlKey: false, metaKey: false, altKey: false })).toBe("dashboard");
  });

  it("never embeds message bodies, only subjects", () => {
    expect(summarizePrompt("Budget")).toContain('"Budget"');
    expect(draftReplyPrompt("Budget", "decline")).toMatch(/Decline politely/);
  });

  it("maps keys to commands and ignores modifier chords", () => {
    expect(commandForKey({ key: "e", ctrlKey: false, metaKey: false, altKey: false })).toBe("archive");
    expect(commandForKey({ key: "3", ctrlKey: false, metaKey: false, altKey: false })).toBe("bucket:2");
    expect(commandForKey({ key: "e", ctrlKey: true, metaKey: false, altKey: false })).toBeNull();
  });

  it("snoozes to 8am tomorrow", () => {
    const d = tomorrowMorning(new Date(2026, 10, 26, 15, 30));
    expect([d.getDate(), d.getHours(), d.getMinutes()]).toEqual([27, 8, 0]);
  });
});

import { aiRestrictionFor, exclusionClause } from "../src/core/aiPolicy";

describe("client AI restrictions", () => {
  it("blocks any email involving a restricted domain or address", () => {
    expect(aiRestrictionFor(["me@firm.com", "cfo@noai-client.com"], ["@noai-client.com"])).toBe("@noai-client.com");
    expect(aiRestrictionFor(["a@other.com"], ["@noai-client.com", "x@y.com"])).toBeNull();
    expect(aiRestrictionFor(["X@Y.com"], ["x@y.com"])).toBe("x@y.com");
  });
  it("adds an exclusion clause to the daily brief only when needed", () => {
    expect(exclusionClause([])).toBe("");
    expect(exclusionClause(["@noai-client.com"])).toMatch(/Exclude any email.*@noai-client\.com/);
  });
});
