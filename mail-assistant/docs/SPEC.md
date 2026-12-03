# Inbox Flow: product and technical spec

> Superhuman-style speed inside Outlook, with Microsoft 365 Copilot as the AI layer.
> Built to fit a corporate M365 tenant (BDO): no backend, least-privilege delegated access, nothing leaves the tenant.

## 1. Goals

| Goal | Measure |
|---|---|
| Get to inbox zero faster | < 1 min to clear 20 low-value emails with the keyboard |
| Never drop a ball | 100% of unanswered sent mail older than 2 days surfaces in **Waiting** |
| Reply faster, in my voice | One key to a Copilot draft prompt; the draft matches past Sent Items style |
| Pass security review | No new data processors, no stored secrets, no Mail.Send |

**Non-goals for v1:** a replacement mail client, auto-sending, cross-mailbox or shared-mailbox triage, and mobile Outlook (add-ins with the unified manifest aren't supported there).

## 2. Architecture

```
┌──────────────── Outlook (new / classic Windows / web) ────────────────┐
│  Inbox Flow task pane (static HTML/TS, Office.js)                     │
│   ├─ Triage engine (on-device rules)  ──► split inbox                 │
│   ├─ Follow-up tracker (on-device)    ──► Waiting list + nudges       │
│   ├─ Action-item extractor (offline)  ──► quick checklist             │
│   └─ Copilot prompt builder           ──► clipboard ──┐               │
│            │ NAA token (brokered by Outlook)          │               │
│            ▼                                          ▼               │
│   Microsoft Graph /me/* (delegated)        Microsoft 365 Copilot      │
│                                            + "Inbox Flow" agent       │
│                                              (Email/People/Meetings)  │
└───────────────────────────────────────────────────────────────────────┘
      Hosting: static files on a BDO-controlled HTTPS origin (no server code)
```

**Key decision: why "Copilot is the brain"**
- Copilot already sits inside BDO's compliance boundary: sensitivity labels, DLP, retention and audit. A separate LLM would be a new data processor that needs its own review.
- The add-in handles **speed** (deterministic triage, keyboard flows, follow-up math). Copilot handles **language** (summaries, drafts, action items).
- Handoff mechanism in v1: a tailored prompt is copied to the clipboard and the user pastes it into Copilot or the Inbox Flow agent. Prompts contain only the subject line, never the body. Copilot reads the email itself under its own governance.
- Upgrade path (v2): Copilot agent **actions** call into the add-in directly ("snooze this", "track follow-up"), which removes the clipboard step. Office add-in plus agent integration is currently in preview, so it stays out of v1.

## 3. Features (v1)

| Feature | How it works | Where |
|---|---|---|
| **Split inbox** | Rules: calendar → automated → newsletter → scored person-to-person (VIP +50, direct-to-me +20, internal +10, ask/deadline +15 each…). Score ≥ 30 = Important. Each row shows why it was ranked | `src/core/triage.ts` |
| **Keyboard-first** | `j/k` move, `e` done, `h` snooze, `f` flag, `s/r/a` Copilot, `w` waiting, `1–5` inboxes, `?` help | `src/core/shortcuts.ts` |
| **Snooze** | Writes the time into a custom MAPI property on the message, then moves it to a `Snoozed` folder. Returned to the Inbox on the next open once due | `graphMailSource.ts` |
| **Follow-ups** | Latest sent message per conversation with no later reply from anyone else, older than N days. **Nudge** opens a pre-filled compose window. The user sends | `src/core/followups.ts` |
| **Action items** | Instant offline extraction (requests + due phrases, ignores quoted history). "Action items" button → Copilot for the full version | `src/core/actionItems.ts` |
| **AI drafting** | Tone presets (concise/friendly/formal/accept/decline) + optional intent → Copilot prompt that says "match my Sent Items style; no invented facts; [placeholders]" | `src/core/copilotPrompts.ts` |
| **Dashboard row** | One click → Copilot prompt that proposes numbered rows for the user's work list and writes them only after the user replies "sync" (flow-owned fields protected). Replaces the old daily-brief button, which duplicated the existing morning brief | `d` / "Dashboard row" |
| **No-AI clients** | Addresses/@domains whose engagement terms restrict AI. Copilot actions are disabled for those emails, and the daily brief excludes them | `src/core/aiPolicy.ts` |
| **Copilot agent** | Declarative agent with BDO-appropriate instructions (no definitive tax/audit opinions in drafts, no cross-client leakage, user always sends) | `appPackage/declarativeAgent.json` |

## 4. Time-boxed plan

**Approval status (Dec 3, 2026):** the firm's AI team confirmed the Copilot agent is a personal-productivity agent using broadly available connectors, so no further AI review is needed. The add-in's own Graph access (app registration, `Mail.ReadWrite`, hosting) is a separate IT question. Confirm it before closing the architecture review.

The rollout is phased so each step needs only the approval it actually requires:

| Phase | What runs | Needs | Status |
|---|---|---|---|
| **A. Copilot agent** | Inbox Flow agent in Copilot (triage brief, summaries, drafts, follow-ups) | Nothing more: cleared | **Ready now** |
| **B. Add-in, lite mode** | Pane on the open email: Copilot prompts (summarize, action items, reply, **Dashboard row → "sync"**), offline action items, No-AI clients check. No Graph, no app registration | Add-in deployment to one user (`MailboxItem.Read.User`) + an approved HTTPS host for the static files | Built; aligned with the Work Dashboard (Dec 3) |
| **C. Add-in, full** | Split inbox, snooze, undo, Waiting list, nudges | App registration + `Mail.ReadWrite` + hosting | Built; **parked**: the Work Dashboard flows already cover waiting/follow-ups |

| Box | Duration | Outcome | Status |
|---|---|---|---|
| 0. Access check | — | Approval path identified | ✅ |
| 1. Demo | — | Browser demo, synthetic data | ✅ |
| 2. Submit | — | AI intake, architecture review, AI-team email | ✅ |
| 3. Hardening | 1 week | Paging up to 300 inbox / 1,000 sent, throttling retry, plain-language errors, instant archive/snooze with undo (`z`), lite mode, screen-reader labels | ✅ |
| 4. Phase A | 1 day | Agent live in Copilot; 5 days of daily use | Next |
| 5. Phase B/C decision | IT-dependent | Confirm whether the add-in's Graph access needs review | Next |
| 6. Pilot add-in | 1 week | Deployed to me only | Pending |
| 7. Copilot actions (v2) | 2 weeks | Agent calls add-in actions directly | Pending |

## 5. Backlog (post-v1)

- Read-time "reply needed" badge in the reading pane (on-send / item-changed event)
- Snippets / templates with variables (stored in roaming settings)
- Send-later reminder ("remind me if no reply in 3 days" at compose time, via OnMessageSend event)
- Bulk actions: "archive all newsletters older than 2 days"
- Optional Azure OpenAI path, **only** if IT prefers an in-tenant model for automatic (non-clipboard) summaries

## 6. Risks

| Risk | Mitigation |
|---|---|
| IT won't grant Graph `Mail.ReadWrite` | Fallback mode: Office.js-only (current message actions + Copilot prompts; no split inbox) |
| No Copilot licence | Prompts still work in free Copilot Chat only if policy allows, otherwise fall back to the offline action items. Request a licence |
| Outlook on Mac | Unified-manifest add-ins aren't supported there. Provide an XML add-in-only manifest if needed |
| Copilot clipboard step feels clunky | v2 agent actions; keep prompts short and single-purpose |
