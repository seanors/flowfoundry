import { extractActionItems } from "../core/actionItems";
import { aiRestrictionFor } from "../core/aiPolicy";
import {
  actionItemsPrompt,
  dashboardRowPrompt,
  draftReplyPrompt,
  followUpPrompt,
  summarizePrompt,
  TONES,
  type Tone,
} from "../core/copilotPrompts";
import { findAwaitingReplies, nudgeBody } from "../core/followups";
import { friendlyError } from "../core/resilience";
import { commandForKey, isTypingTarget, SHORTCUTS, tomorrowMorning, type Command } from "../core/shortcuts";
import { triageAll } from "../core/triage";
import { BUCKETS, type Bucket, type FollowUp, type MailSummary, type TriageResult } from "../core/types";
import { ENTRA_CLIENT_ID, loadSettings, saveSettings, type Settings } from "../services/config";
import { GraphMailSource } from "../services/graphMailSource";
import type { MailSource } from "../services/mailSource";
import { MockMailSource } from "../services/mockMailSource";
import { composeMessage, copyText, currentItem, inOutlook, onItemChanged, openMessage } from "../services/officeHost";

type View = Bucket | "waiting";
/** graph: full app · demo: browser with fictional data · lite: inside Outlook before Graph access is approved */
type Mode = "graph" | "demo" | "lite";

const state = {
  mode: "demo" as Mode,
  source: null as unknown as MailSource,
  undo: null as null | { id: string; label: string },
  loading: false,
  settings: loadSettings(),
  me: { name: "", address: "" },
  mails: [] as MailSummary[],
  triage: new Map<string, TriageResult>(),
  followUps: [] as FollowUp[],
  view: "important" as View,
  selected: 0,
  currentSubject: "",
  currentParticipants: [] as string[],
};

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector(sel) as T;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & Record<string, unknown> = {},
  ...children: (Node | string | null | false)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("data-") || k.startsWith("aria-") || k === "role") node.setAttribute(k, String(v));
    else (node as unknown as Record<string, unknown>)[k] = v;
  }
  for (const c of children) if (c) node.append(c);
  return node;
}

let toastTimer = 0;
function toast(msg: string) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (t.hidden = true), 3500);
}

async function toCopilot(prompt: string) {
  await copyText(prompt);
  toast(
    inOutlook()
      ? "Prompt copied. Open Copilot (or the Inbox Flow agent) and paste with Ctrl+V."
      : "Prompt copied. Paste it into Microsoft 365 Copilot.",
  );
}

function relTime(iso: string): string {
  const mins = Math.round((Date.now() - Date.parse(iso)) / 60_000);
  if (mins < 60) return `${Math.max(mins, 1)}m`;
  if (mins < 1440) return `${Math.round(mins / 60)}h`;
  return `${Math.round(mins / 1440)}d`;
}

// ---------- data ----------

function showBanner(msg: string | null) {
  const b = $("#banner");
  b.hidden = !msg;
  $("#banner-text").textContent = msg ?? "";
}

async function refresh() {
  if (state.mode === "lite" || state.loading) return;
  state.loading = true;
  if (!state.mails.length) $("#list").replaceChildren(el("div", { className: "empty" }, "Loading your inbox…"));
  try {
    if (state.source.kind === "graph") {
      const moved = await state.source.unsnoozeDue();
      if (moved) toast(`${moved} snoozed email(s) are back in your inbox.`);
    }
    const since = new Date(Date.now() - state.settings.lookbackDays * 86_400_000).toISOString();
    const [mails, sent, inbound] = await Promise.all([
      state.source.inbox(),
      state.source.sentSince(since),
      state.source.inboundSince(since),
    ]);
    state.mails = mails;
    state.triage = triageAll(mails, { me: state.me.address, ...state.settings });
    state.followUps = findAwaitingReplies(sent, inbound, { me: state.me.address, waitDays: state.settings.waitDays });
    showBanner(null);
    render();
  } catch (err) {
    console.error(err);
    showBanner(`Couldn't load mail. ${friendlyError(err)}`);
  } finally {
    state.loading = false;
  }
}

function visibleMails(): MailSummary[] {
  if (state.view === "waiting") return [];
  return state.mails.filter((m) => state.triage.get(m.id)?.bucket === state.view);
}

function selectedMail(): MailSummary | undefined {
  return visibleMails()[state.selected];
}

// ---------- rendering ----------

function render() {
  renderTabs();
  renderList();
}

function renderTabs() {
  const counts = new Map<Bucket, number>();
  for (const m of state.mails) {
    const b = state.triage.get(m.id)!.bucket;
    counts.set(b, (counts.get(b) ?? 0) + 1);
  }
  const tab = (id: View, label: string, count: number, key: string) =>
    el(
      "button",
      {
        role: "tab",
        "aria-selected": String(state.view === id),
        "aria-controls": "list",
        tabIndex: state.view === id ? 0 : -1,
        title: `${label} (${key})`,
        onclick: () => setView(id),
      },
      label,
      el("span", { className: "count" }, String(count)),
    );
  $("#tabs").replaceChildren(
    ...BUCKETS.map((b) => tab(b.id, b.label, counts.get(b.id) ?? 0, b.key)),
    tab("waiting", "Waiting", state.followUps.length, "w"),
  );
}

function renderList() {
  const list = $("#list");
  if (state.view === "waiting") return renderFollowUps(list);

  const mails = visibleMails();
  state.selected = Math.min(state.selected, Math.max(mails.length - 1, 0));
  if (!mails.length) {
    list.replaceChildren(el("div", { className: "empty" }, "Inbox zero here. ✓"));
    return;
  }
  list.replaceChildren(
    ...mails.map((m, i) => {
      const t = state.triage.get(m.id)!;
      const row = el(
        "div",
        {
          id: `row-${i}`,
          className: `row${m.isRead ? " read" : ""}`,
          role: "option",
          tabIndex: -1,
          "aria-label": `${m.isRead ? "" : "Unread. "}${m.flagged ? "Flagged. " : ""}From ${m.from.name || m.from.address}. ${m.subject}. ${relTime(m.receivedDateTime)} ago`,
          "aria-selected": String(i === state.selected),
          onclick: () => select(i),
          ondblclick: () => openMessage(m.id),
        },
        el("span", { className: "from" }, m.flagged ? el("span", { className: "flag" }, "⚑ ") : null, m.from.name || m.from.address),
        el("span", { className: "time" }, relTime(m.receivedDateTime)),
        el("span", { className: "subject" }, m.subject),
        el("span", { className: "preview" }, m.bodyPreview),
        t.reasons.length && state.view === "important" ? el("span", { className: "why" }, t.reasons.join(" · ")) : null,
        el(
          "div",
          { className: "row-actions" },
          el("button", { title: "Archive (e)", onclick: (e: Event) => (e.stopPropagation(), run("archive")) }, "Done"),
          el("button", { title: "Snooze (h)", onclick: (e: Event) => (e.stopPropagation(), run("snooze")) }, "Snooze"),
          el("button", { title: "Flag (f)", onclick: (e: Event) => (e.stopPropagation(), run("flag")) }, m.flagged ? "Unflag" : "Flag"),
          el("button", { title: "Copilot summary (s)", onclick: (e: Event) => (e.stopPropagation(), run("summarize")) }, "Summarize"),
        ),
      );
      return row;
    }),
  );
  list.setAttribute("aria-activedescendant", `row-${state.selected}`);
  list.children[state.selected]?.scrollIntoView({ block: "nearest" });
}

function renderFollowUps(list: HTMLElement) {
  if (!state.followUps.length) {
    list.replaceChildren(el("div", { className: "empty" }, "Nobody owes you a reply. ✓"));
    return;
  }
  const firstName = state.me.name.split(" ")[0] ?? "";
  list.replaceChildren(
    ...state.followUps.map((f) => {
      const to = f.sent.toRecipients.map((r) => r.name || r.address).join(", ");
      return el(
        "div",
        { className: "row", role: "option", "aria-selected": "true" },
        el("span", { className: "from" }, to),
        el("span", { className: "time" }, `${f.daysWaiting}d waiting`),
        el("span", { className: "subject" }, f.sent.subject),
        el(
          "div",
          { className: "row-actions" },
          el(
            "button",
            {
              className: "primary",
              title: "Opens a pre-filled draft for you to review and send",
              onclick: () =>
                composeMessage(
                  f.sent.toRecipients.map((r) => r.address),
                  `Re: ${f.sent.subject.replace(/^re:\s*/i, "")}`,
                  nudgeBody(f, firstName),
                ),
            },
            "Nudge",
          ),
          el(
            "button",
            {
              onclick: () =>
                aiBlocked(f.sent.toRecipients.map((r) => r.address)) ||
                toCopilot(followUpPrompt(f.sent.subject, to, f.daysWaiting)),
            },
            "Copilot draft",
          ),
        ),
      );
    }),
  );
}

async function renderCurrent() {
  // In demo mode (no Outlook), preview the selected message instead of the open one.
  const sel = selectedMail();
  const item =
    (await currentItem()) ??
    (!inOutlook() && sel ? { subject: sel.subject, body: sel.bodyPreview, participants: participantsOf(sel) } : null);
  const card = $("#current");
  card.hidden = !item;
  if (!item) return;
  state.currentSubject = item.subject;
  state.currentParticipants = item.participants;
  $("#current-subject").textContent = item.subject;
  const actions = extractActionItems(item.body);
  $("#action-list").replaceChildren(
    ...(actions.length
      ? actions.map((a) => el("li", {}, a.text, a.due ? el("span", { className: "due" }, ` — due ${a.due}`) : null))
      : [el("li", {}, "No obvious requests found.")]),
  );
}

// ---------- commands ----------

function setView(v: View) {
  state.view = v;
  state.selected = 0;
  render();
  if (!inOutlook()) void renderCurrent();
}

function select(i: number) {
  state.selected = i;
  renderList();
  if (!inOutlook()) void renderCurrent();
}

function subjectForPrompt(): string {
  return selectedMail()?.subject ?? state.currentSubject;
}

function participantsOf(m: MailSummary): string[] {
  return [m.from, ...m.toRecipients, ...m.ccRecipients].map((a) => a.address);
}

/** Returns true (and explains) when client engagement terms bar AI for this email. */
function aiBlocked(participants: string[]): boolean {
  const hit = aiRestrictionFor(participants, state.settings.aiRestricted);
  if (hit) toast(`Copilot is off for ${hit} (client AI restriction). Handle this one manually.`);
  return Boolean(hit);
}

function aiBlockedForSelection(): boolean {
  const m = selectedMail();
  return aiBlocked(m ? participantsOf(m) : state.currentParticipants);
}

async function mutate(action: () => Promise<void>, msg: string) {
  try {
    await action();
    toast(msg);
    await refresh();
  } catch (err) {
    toast(`Failed: ${friendlyError(err)}`);
  }
}

/** Superhuman-style: remove the row instantly, do the work in the background, roll back on failure. */
async function moveOut(m: MailSummary, action: (id: string) => Promise<string>, label: string) {
  const index = state.mails.indexOf(m);
  state.mails.splice(index, 1);
  render();
  toast(`${label}. Press z to undo.`);
  try {
    const newId = await action(m.id);
    state.undo = { id: newId, label };
  } catch (err) {
    state.mails.splice(index, 0, m);
    render();
    toast(`Couldn't complete that: ${friendlyError(err)}`);
  }
}

async function undo() {
  const u = state.undo;
  if (!u) return toast("Nothing to undo.");
  state.undo = null;
  try {
    await state.source.restore(u.id);
    toast(`${u.label}: undone.`);
    await refresh();
  } catch (err) {
    toast(`Couldn't undo: ${friendlyError(err)}`);
  }
}

function needsInbox(): boolean {
  if (state.mode !== "lite") return false;
  toast("Inbox actions turn on once mailbox access is approved. Copilot actions work now.");
  return true;
}

async function run(cmd: Command) {
  const m = selectedMail();
  const len = visibleMails().length;
  switch (cmd) {
    case "next":
      return select(Math.min(state.selected + 1, Math.max(len - 1, 0)));
    case "prev":
      return select(Math.max(state.selected - 1, 0));
    case "open":
      return m && openMessage(m.id);
    case "archive":
      if (needsInbox()) return;
      return m && moveOut(m, (id) => state.source.archive(id), "Archived");
    case "snooze":
      if (needsInbox()) return;
      return m && moveOut(m, (id) => state.source.snooze(id, tomorrowMorning()), "Snoozed until tomorrow 8:00");
    case "undo":
      if (needsInbox()) return;
      return undo();
    case "flag":
      if (needsInbox()) return;
      return m && mutate(() => state.source.setFlag(m.id, !m.flagged), m.flagged ? "Unflagged." : "Flagged.");
    case "summarize":
      if (aiBlockedForSelection()) return;
      return toCopilot(summarizePrompt(subjectForPrompt()));
    case "actions":
      if (aiBlockedForSelection()) return;
      return toCopilot(actionItemsPrompt(subjectForPrompt()));
    case "dashboard":
      if (aiBlockedForSelection()) return;
      return toCopilot(dashboardRowPrompt(subjectForPrompt()));
    case "reply":
      if (aiBlockedForSelection()) return;
      return toCopilot(
        draftReplyPrompt(subjectForPrompt(), $<HTMLSelectElement>("#tone").value as Tone, $<HTMLInputElement>("#intent").value),
      );
    case "followups":
      if (needsInbox()) return;
      return setView("waiting");
    case "refresh":
      return refresh();
    case "help":
      return $<HTMLDialogElement>("#help-dialog").showModal();
    default:
      if (cmd.startsWith("bucket:") && !needsInbox()) setView(BUCKETS[Number(cmd.slice(7))].id);
  }
}

// ---------- settings ----------

function openSettings() {
  const dlg = $<HTMLDialogElement>("#settings-dialog");
  const f = $<HTMLFormElement>("#settings-form");
  (f.elements.namedItem("vipSenders") as HTMLTextAreaElement).value = state.settings.vipSenders.join(", ");
  (f.elements.namedItem("internalDomains") as HTMLInputElement).value = state.settings.internalDomains.join(", ");
  (f.elements.namedItem("waitDays") as HTMLInputElement).value = String(state.settings.waitDays);
  (f.elements.namedItem("aiRestricted") as HTMLTextAreaElement).value = state.settings.aiRestricted.join(", ");
  dlg.onclose = async () => {
    if (dlg.returnValue !== "save") return;
    const list = (name: string) =>
      (f.elements.namedItem(name) as HTMLInputElement).value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    const next: Settings = {
      ...state.settings,
      vipSenders: list("vipSenders"),
      internalDomains: list("internalDomains"),
      aiRestricted: list("aiRestricted"),
      waitDays: Math.max(1, Number((f.elements.namedItem("waitDays") as HTMLInputElement).value) || 2),
    };
    state.settings = next;
    await saveSettings(next).catch(() => toast("Settings saved for this session only."));
    await refresh();
  };
  dlg.showModal();
}

// ---------- boot ----------

function wireStatic() {
  $<HTMLSelectElement>("#tone").replaceChildren(...TONES.map((t) => el("option", { value: t.id }, t.label)));
  $("#help-table").replaceChildren(
    ...SHORTCUTS.map((s) => el("tr", {}, el("td", {}, el("kbd", {}, s.keys)), el("td", {}, s.label))),
    el("tr", {}, el("td", {}, el("kbd", {}, "1–5")), el("td", {}, "Switch inbox")),
  );
  $("#btn-refresh").onclick = () => run("refresh");
  $("#btn-help").onclick = () => run("help");
  $("#btn-settings").onclick = openSettings;
  document.querySelectorAll<HTMLButtonElement>("[data-copilot]").forEach((b) => {
    b.onclick = () => run(b.dataset.copilot as Command);
  });
  document.addEventListener("keydown", (e) => {
    if (isTypingTarget(e.target) || document.querySelector("dialog[open]")) return;
    const cmd = commandForKey(e);
    if (cmd) {
      e.preventDefault();
      void run(cmd);
    }
  });
}

async function boot() {
  const outlook = inOutlook();
  // Never show fictional mail inside a real mailbox: without Graph access, Outlook gets "lite" mode.
  state.mode = outlook ? (ENTRA_CLIENT_ID ? "graph" : "lite") : "demo";
  state.source = state.mode === "graph" ? new GraphMailSource() : new MockMailSource();
  $("#mode").textContent = { graph: "Connected", demo: "Demo data", lite: "Current email" }[state.mode];
  wireStatic();
  $("#banner-retry").onclick = () => void startInbox();

  if (state.mode === "lite") {
    $("#tabs").hidden = true;
    $("#list").replaceChildren(
      el(
        "div",
        { className: "empty" },
        "Copilot actions work on the open email. Inbox triage, snooze and follow-ups turn on once mailbox access is approved.",
      ),
    );
  } else {
    await startInbox();
  }
  await renderCurrent();
  onItemChanged(() => void renderCurrent());
}

async function startInbox() {
  try {
    state.me = await state.source.me();
  } catch (err) {
    showBanner(`Sign-in failed. ${friendlyError(err)}`);
    return;
  }
  await refresh();
}

if (typeof Office !== "undefined") Office.onReady(() => void boot());
else void boot();
