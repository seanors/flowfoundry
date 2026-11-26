import type { Address, InboundRef, MailSummary, SentMail } from "../core/types";
import { getAccessToken } from "./auth";
import { GRAPH_SCOPES } from "./config";
import type { MailSource } from "./mailSource";

const GRAPH = "https://graph.microsoft.com/v1.0";
const SNOOZE_FOLDER = "Snoozed";
// Custom MAPI named property holding the snooze time, stored on the message itself.
const SNOOZE_PROP = "String {6e2f1c3a-7d1b-4f0e-9a51-2b8c4d7e9f10} Name InboxFlowSnoozeUntil";

const LIST_FIELDS = [
  "id",
  "conversationId",
  "subject",
  "from",
  "toRecipients",
  "ccRecipients",
  "receivedDateTime",
  "bodyPreview",
  "isRead",
  "importance",
  "hasAttachments",
  "flag",
  "categories",
  "internetMessageHeaders",
].join(",");

type GraphRecipient = { emailAddress?: { name?: string; address?: string } };
type GraphMessage = Record<string, unknown> & {
  id: string;
  conversationId: string;
  subject?: string;
  from?: GraphRecipient;
  toRecipients?: GraphRecipient[];
  ccRecipients?: GraphRecipient[];
  flag?: { flagStatus?: string };
};

const addr = (r?: GraphRecipient): Address => ({
  name: r?.emailAddress?.name ?? "",
  address: r?.emailAddress?.address ?? "",
});

async function graph<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken(GRAPH_SCOPES);
  const res = await fetch(path.startsWith("http") ? path : `${GRAPH}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: 'outlook.body-content-type="text"',
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`Graph ${res.status}: ${await res.text()}`);
  return (res.status === 204 ? undefined : await res.json()) as T;
}

function toSummary(m: GraphMessage): MailSummary {
  return {
    id: m.id,
    conversationId: m.conversationId,
    subject: m.subject ?? "(no subject)",
    from: addr(m.from),
    toRecipients: (m.toRecipients ?? []).map(addr),
    ccRecipients: (m.ccRecipients ?? []).map(addr),
    receivedDateTime: String(m.receivedDateTime),
    bodyPreview: String(m.bodyPreview ?? ""),
    isRead: Boolean(m.isRead),
    importance: (m.importance as MailSummary["importance"]) ?? "normal",
    hasAttachments: Boolean(m.hasAttachments),
    flagged: m.flag?.flagStatus === "flagged",
    categories: (m.categories as string[]) ?? [],
    internetMessageHeaders: m.internetMessageHeaders as MailSummary["internetMessageHeaders"],
  };
}

export class GraphMailSource implements MailSource {
  readonly kind = "graph" as const;
  private snoozeFolderId: string | null = null;
  private cachedMe: Address | null = null;

  async me(): Promise<Address> {
    if (!this.cachedMe) {
      const u = await graph<{ displayName: string; mail?: string; userPrincipalName: string }>(
        "/me?$select=displayName,mail,userPrincipalName",
      );
      this.cachedMe = { name: u.displayName, address: u.mail ?? u.userPrincipalName };
    }
    return this.cachedMe;
  }

  async inbox(top = 75): Promise<MailSummary[]> {
    const r = await graph<{ value: GraphMessage[] }>(
      `/me/mailFolders/inbox/messages?$top=${top}&$orderby=receivedDateTime desc&$select=${LIST_FIELDS}`,
    );
    return r.value.map(toSummary);
  }

  async sentSince(sinceIso: string): Promise<SentMail[]> {
    const r = await graph<{ value: GraphMessage[] }>(
      `/me/mailFolders/sentitems/messages?$top=200&$filter=sentDateTime ge ${sinceIso}` +
        `&$orderby=sentDateTime desc&$select=id,conversationId,subject,toRecipients,sentDateTime`,
    );
    return r.value.map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      subject: m.subject ?? "(no subject)",
      toRecipients: (m.toRecipients ?? []).map(addr),
      sentDateTime: String(m.sentDateTime),
    }));
  }

  async inboundSince(sinceIso: string): Promise<InboundRef[]> {
    // Searches all folders (replies may have been filed by rules).
    const r = await graph<{ value: GraphMessage[] }>(
      `/me/messages?$top=500&$filter=receivedDateTime ge ${sinceIso}&$select=conversationId,from,receivedDateTime`,
    );
    return r.value.map((m) => ({
      conversationId: m.conversationId,
      from: addr(m.from),
      receivedDateTime: String(m.receivedDateTime),
    }));
  }

  async archive(id: string): Promise<void> {
    await graph(`/me/messages/${encodeURIComponent(id)}/move`, {
      method: "POST",
      body: JSON.stringify({ destinationId: "archive" }),
    });
  }

  private async snoozeFolder(): Promise<string> {
    if (this.snoozeFolderId) return this.snoozeFolderId;
    const found = await graph<{ value: { id: string }[] }>(
      `/me/mailFolders?$filter=displayName eq '${SNOOZE_FOLDER}'&$select=id`,
    );
    this.snoozeFolderId =
      found.value[0]?.id ??
      (
        await graph<{ id: string }>("/me/mailFolders", {
          method: "POST",
          body: JSON.stringify({ displayName: SNOOZE_FOLDER }),
        })
      ).id;
    return this.snoozeFolderId;
  }

  async snooze(id: string, until: Date): Promise<void> {
    const folder = await this.snoozeFolder();
    await graph(`/me/messages/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ singleValueExtendedProperties: [{ id: SNOOZE_PROP, value: until.toISOString() }] }),
    });
    await graph(`/me/messages/${encodeURIComponent(id)}/move`, {
      method: "POST",
      body: JSON.stringify({ destinationId: folder }),
    });
  }

  async unsnoozeDue(now = new Date()): Promise<number> {
    const folder = await this.snoozeFolder();
    const r = await graph<{ value: (GraphMessage & { singleValueExtendedProperties?: { value: string }[] })[] }>(
      `/me/mailFolders/${folder}/messages?$top=100&$select=id` +
        `&$expand=singleValueExtendedProperties($filter=id eq '${SNOOZE_PROP}')`,
    );
    let moved = 0;
    for (const m of r.value) {
      const until = m.singleValueExtendedProperties?.[0]?.value;
      if (!until || Date.parse(until) <= now.getTime()) {
        await graph(`/me/messages/${encodeURIComponent(m.id)}/move`, {
          method: "POST",
          body: JSON.stringify({ destinationId: "inbox" }),
        });
        moved++;
      }
    }
    return moved;
  }

  async setFlag(id: string, flagged: boolean): Promise<void> {
    await graph(`/me/messages/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ flag: { flagStatus: flagged ? "flagged" : "notFlagged" } }),
    });
  }
}
