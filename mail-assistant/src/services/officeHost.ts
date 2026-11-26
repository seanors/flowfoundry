/** Thin wrappers over Office.js with browser fallbacks for demo mode. */

export function inOutlook(): boolean {
  return Boolean(globalThis.Office?.context?.mailbox);
}

export interface CurrentItem {
  subject: string;
  body: string;
  participants: string[];
}

export function currentItem(): Promise<CurrentItem | null> {
  const item = globalThis.Office?.context?.mailbox?.item as Office.MessageRead | undefined;
  if (!item || typeof item.subject !== "string") return Promise.resolve(null);
  return new Promise((resolve) =>
    item.body.getAsync(Office.CoercionType.Text, (r) =>
      resolve({
        subject: item.subject,
        body: r.status === Office.AsyncResultStatus.Succeeded ? r.value : "",
        participants: [item.from, ...(item.to ?? []), ...(item.cc ?? [])]
          .filter(Boolean)
          .map((a) => a.emailAddress),
      }),
    ),
  );
}

export function onItemChanged(cb: () => void): void {
  globalThis.Office?.context?.mailbox?.addHandlerAsync?.(Office.EventType.ItemChanged, cb);
}

export function openMessage(graphId: string): void {
  if (!inOutlook()) return;
  const mb = Office.context.mailbox;
  mb.displayMessageForm(mb.convertToEwsId(graphId, Office.MailboxEnums.RestVersion.v2_0));
}

/** Opens a compose window pre-filled. The user reviews and presses Send — we never send. */
export function composeMessage(to: string[], subject: string, body: string): void {
  if (inOutlook()) {
    Office.context.mailbox.displayNewMessageForm({
      toRecipients: to,
      subject,
      htmlBody: body
        .split("\n")
        .map((l) => l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"))
        .join("<br>"),
    });
  } else {
    const q = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(`mailto:${to.join(",")}?${q}`);
  }
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    /* Office webviews can block the async clipboard API; fall back below. */
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  ta.remove();
}
