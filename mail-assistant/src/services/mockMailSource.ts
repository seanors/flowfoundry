import type { Address, InboundRef, MailSummary, SentMail } from "../core/types";
import type { MailSource } from "./mailSource";

/** Fictional demo data so the UI runs in any browser without a mailbox. */
const ME: Address = { name: "Alex Morgan", address: "alex.morgan@example.com" };
const H = 3_600_000;
const D = 24 * H;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

const p = (name: string, address: string): Address => ({ name, address });
const PARTNER = p("Jordan Lee", "jordan.lee@example.com");
const CLIENT = p("Priya Shah", "priya.shah@client-co.test");
const PEER = p("Sam Rivera", "sam.rivera@example.com");

function mail(partial: Partial<MailSummary> & Pick<MailSummary, "id" | "subject" | "from">): MailSummary {
  return {
    conversationId: `c-${partial.id}`,
    toRecipients: [ME],
    ccRecipients: [],
    receivedDateTime: ago(2 * H),
    bodyPreview: "",
    isRead: false,
    importance: "normal",
    hasAttachments: false,
    flagged: false,
    categories: [],
    ...partial,
  };
}

const INBOX: MailSummary[] = [
  mail({
    id: "m1",
    subject: "Q4 engagement letter — need your review",
    from: PARTNER,
    importance: "high",
    bodyPreview:
      "Can you review the attached engagement letter and send me comments by Friday? Please also confirm the fee schedule with Priya.",
    hasAttachments: true,
  }),
  mail({
    id: "m2",
    subject: "Re: Data request list",
    from: CLIENT,
    receivedDateTime: ago(5 * H),
    bodyPreview:
      "Thanks for the list. Could you clarify item 7? We need to know which ledger extract you want before end of day tomorrow.",
  }),
  mail({
    id: "m3",
    subject: "Lunch & learn slides",
    from: PEER,
    ccRecipients: [ME],
    toRecipients: [p("Team", "team@example.com")],
    receivedDateTime: ago(1 * D),
    isRead: true,
    bodyPreview: "Sharing the slides from today's session for anyone who missed it.",
  }),
  mail({
    id: "m4",
    subject: "Your weekly industry digest",
    from: p("Insights", "newsletter@publisher.test"),
    internetMessageHeaders: [{ name: "List-Unsubscribe", value: "<mailto:unsub@publisher.test>" }],
    bodyPreview: "Top stories this week in audit, tax and advisory…",
  }),
  mail({
    id: "m5",
    subject: "[Alert] Timesheet reminder",
    from: p("Timesheets", "no-reply@timesystem.test"),
    bodyPreview: "Your timesheet for this week has not been submitted.",
  }),
  mail({
    id: "m6",
    subject: "Accepted: Planning meeting",
    from: PEER,
    meetingMessageType: "meetingAccepted",
    bodyPreview: "",
  }),
  mail({
    id: "m7",
    subject: "Quick question on the tax memo",
    from: PEER,
    receivedDateTime: ago(30 * 60_000),
    bodyPreview: "Do you have the final version of the tax memo? Let me know when you get a sec.",
  }),
];

const SENT: SentMail[] = [
  {
    id: "s1",
    conversationId: "c-s1",
    subject: "Draft findings for your review",
    toRecipients: [CLIENT],
    sentDateTime: ago(4 * D),
  },
  {
    id: "s2",
    conversationId: "c-s2",
    subject: "Staffing for January",
    toRecipients: [PARTNER],
    sentDateTime: ago(3 * D),
  },
  {
    id: "s3",
    conversationId: "c-m2",
    subject: "Data request list",
    toRecipients: [CLIENT],
    sentDateTime: ago(2 * D),
  },
];

export class MockMailSource implements MailSource {
  readonly kind = "mock" as const;
  private items = INBOX.map((m) => ({ ...m }));
  private parked = new Map<string, MailSummary>();

  async me() {
    return ME;
  }
  async inbox() {
    return this.items.map((m) => ({ ...m }));
  }
  async sentSince() {
    return SENT;
  }
  async inboundSince(): Promise<InboundRef[]> {
    return INBOX.map((m) => ({ conversationId: m.conversationId, from: m.from, receivedDateTime: m.receivedDateTime }));
  }
  private park(id: string): string {
    const m = this.items.find((x) => x.id === id);
    if (m) this.parked.set(id, m);
    this.items = this.items.filter((x) => x.id !== id);
    return id;
  }
  async archive(id: string) {
    return this.park(id);
  }
  async snooze(id: string) {
    return this.park(id);
  }
  async restore(id: string) {
    const m = this.parked.get(id);
    if (m) this.items.push(m);
    this.parked.delete(id);
  }
  async unsnoozeDue() {
    return 0;
  }
  async setFlag(id: string, flagged: boolean) {
    const m = this.items.find((x) => x.id === id);
    if (m) m.flagged = flagged;
  }
}
