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
| **Daily brief** | One click → Copilot prompt for reply-today / waiting / deadlines | footer button |
| **Copilot agent** | Declarative agent with BDO-appropriate instructions (no definitive tax/audit opinions in drafts, no cross-client leakage, user always sends) | `appPackage/declarativeAgent.json` |

## 4. Time-boxed plan

| Box | Duration | Outcome | Exit criteria |
|---|---|---|---|
| **0. Access check** | 2 days | Know your deployment path | Answers to the 5 questions in the Security Brief §7 |
| **1. Demo** ✅ | done | Runs in a browser with demo data | `npm run dev`, tests green |
| **2. Approval** | 1–2 weeks (IT-dependent) | Entra app registration + admin consent, hosting origin agreed | Client ID issued; pilot deploy to you only |
| **3. Pilot (you)** | 1 week | Running on your mailbox | Tune triage weights and VIPs; daily use for 5 days |
| **4. Harden** | 1 week | Error handling, paging > 75 msgs, telemetry-free diagnostics, accessibility pass | No P1 bugs; WCAG AA keyboard/contrast |
| **5. Copilot actions (v2)** | 2 weeks | Agent calls add-in actions, no clipboard step | Behind a feature flag; IT re-review if scopes change |
| **6. Team pilot** | 2 weeks | 5–10 colleagues | Feedback survey; go/no-go for wider rollout |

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
