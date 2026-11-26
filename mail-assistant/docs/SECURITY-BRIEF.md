# Inbox Flow: security and compliance brief

*For IT / Information Security review. One page; details in linked source files.*

> **Note:** This brief follows common Microsoft 365 enterprise controls. Map each item to BDO's own policies and add-in approval process. Nothing here assumes an exception to policy.

## 1. Summary

| | |
|---|---|
| **What** | Outlook add-in (task pane) + Microsoft 365 Copilot declarative agent, in one app package |
| **Who uses it** | Individual user (pilot: 1 person) |
| **Backend** | **None.** Static HTML/JS/CSS on an HTTPS origin chosen by IT (e.g. BDO Azure Static Web Apps / Storage static site) |
| **Data stored** | None outside the user's mailbox. Settings sit in Office roaming settings, snooze times in a custom property on the message |
| **AI processing** | Microsoft 365 Copilot only (existing tenant terms). The add-in calls **no** AI or LLM endpoint |
| **Outbound network** | `graph.microsoft.com`, `login.microsoftonline.com`, `appsforoffice.microsoft.com` (enforced by Content-Security-Policy) |
| **Third-party code at runtime** | `@azure/msal-browser` (Microsoft), Office.js (Microsoft). No analytics or trackers |

## 2. Permissions requested (delegated, user consent scope only)

| Scope | Why | Not requested |
|---|---|---|
| `User.Read` | Identify the signed-in user (to detect "sent to me") | — |
| `Mail.ReadWrite` | List Inbox/Sent, move (archive/snooze), flag, set snooze property, create `Snoozed` folder | **`Mail.Send`**: the add-in can't send mail. All nudges open in compose for the user to send |
| Add-in: `MailboxItem.Read.User` | Read the currently open message (for subject + offline action items) | ReadWrite item, `Mailbox.ReadWrite.User` |

Delegated access means the add-in can only reach what the signed-in user already can. Conditional Access, MFA and device compliance apply unchanged.

## 3. Authentication

- **Nested App Authentication (NAA)** via MSAL.js: Outlook brokers the token. No client secret, no certificates, no tokens persisted by the add-in.
- Entra app registration: single-tenant, **SPA** platform, redirect URI `brk-multihub://<hosting-domain>`.
- `VITE_ENTRA_TENANT_ID` pins sign-in to BDO's tenant.

## 4. Data flow

1. User opens the task pane, Outlook issues an NAA token, and the pane calls Graph `/me/mailFolders/...` over TLS.
2. Message metadata and preview text are processed **in memory, in the pane** (triage, follow-up detection). Nothing is written elsewhere.
3. For AI: the pane copies a **prompt template containing only the subject line** to the clipboard. The user pastes it into Copilot, and Copilot reads the email under its own governance (sensitivity labels, DLP, audit).
4. Closing the pane discards all in-memory data.

## 5. Threat model (top items)

| Threat | Control |
|---|---|
| Token theft via XSS | Strict CSP (`script-src 'self' appsforoffice`), no `innerHTML` with mail content (DOM text nodes only), no `eval` |
| Exfiltration to third parties | CSP `connect-src` limited to Microsoft endpoints; no backend; no AI calls |
| Accidental sends / wrong recipient | No `Mail.Send`; every outgoing message goes through Outlook compose and the user |
| Cross-client data leakage in AI drafts | Agent instructions forbid reusing one client's content for another; Copilot honours sensitivity labels |
| AI use on clients whose contracts restrict it | "No-AI clients" list disables Copilot handoff for those emails and excludes them from the daily brief |
| Supply chain | 1 runtime dependency (Microsoft MSAL); lockfile committed; run `npm audit` before each release; hosting origin controlled by IT |
| Over-privilege | Delegated only, no app-only permissions, no shared mailbox access |

## 6. Deployment options (IT decides)

1. **Pilot (recommended):** M365 admin center → *Integrated apps* → upload `inbox-flow.zip` → assign to the pilot user only.
2. **Sideload (if policy allows):** Outlook → *Get Add-ins* → *My add-ins* → *Add a custom add-in* (add-in part only; the Copilot agent needs the Integrated apps / Teams admin route).
3. Copilot agent availability is governed in the Microsoft 365 admin center (*Copilot → Agents*).

## 7. Questions for IT (access check)

1. Is custom add-in sideloading enabled for my account, or must all add-ins go through *Integrated apps*?
2. Can a single-tenant Entra app with delegated `Mail.ReadWrite` get admin consent for a pilot group of one?
3. Which HTTPS origin should host the static files (Azure Static Web Apps, SharePoint CDN, other)?
4. Do I have a Microsoft 365 Copilot licence, and are custom declarative agents allowed?
5. Is there a formal app/AI risk assessment I should file (e.g. an AI use-case register)?

## 8. Verification

- Source: `src/` (≈1.2k lines TypeScript). Unit tests: `npm test`.
- Network calls: see `src/services/graphMailSource.ts` (Graph only) and the CSP in `src/taskpane/taskpane.html`.
- Build output is static and can be diffed and hashed before upload.
