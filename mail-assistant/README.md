# Inbox Flow

Keyboard-first inbox triage for Outlook, with **Microsoft 365 Copilot** as the AI layer.
Split inbox · one-key archive/snooze/flag · Waiting-for-reply nudges · Copilot summaries, action items and replies in your voice.

- **Spec and time-boxed plan:** [`docs/SPEC.md`](docs/SPEC.md)
- **Security brief for IT:** [`docs/SECURITY-BRIEF.md`](docs/SECURITY-BRIEF.md)

## Quick start (demo data, any browser)

```bash
cd mail-assistant
npm install
npm test          # unit tests for triage, follow-ups, action items, shortcuts
npm run dev       # http://localhost:3000/taskpane.html (or https after `npm run certs`)
```

Outside Outlook the pane runs on fictional demo data. Try `j`/`k`, `e` (archive), `z` (undo), `h`, `w`, `1`–`5`, `?`.

Inside Outlook **without** an Entra client ID it runs in **lite mode**: Copilot actions on the open email only, with no mailbox access and never any demo data.

## Run inside Outlook (after IT approval)

1. **Entra app registration** (IT or you, per policy):
   - Single tenant · Platform **Single-page application** · Redirect URI `brk-multihub://localhost:3000` (and later `brk-multihub://<prod-host>`)
   - API permissions (delegated): `User.Read`, `Mail.ReadWrite`
2. `cp .env.example .env.local` and set `VITE_ENTRA_CLIENT_ID` and `VITE_ENTRA_TENANT_ID`.
3. `npm run certs` (trusted localhost HTTPS), then `npm run dev`.
4. `npm run package` builds `appPackage/build/inbox-flow.zip` (add-in + Copilot agent).
   - Dev: sideload if allowed (Outlook → Get Add-ins → My add-ins → Add a custom add-in → from file).
   - Pilot/prod: `npm run build`, host `dist/` on the approved HTTPS origin, then `ADDIN_HOST=https://<host> npm run package` and upload via M365 admin center → Integrated apps.

## Layout

```
appPackage/        unified manifest (add-in + Copilot declarative agent), icons
src/core/          pure logic: triage, follow-ups, action items, Copilot prompts, shortcuts
src/services/      Graph (NAA auth), mock data, Office.js host helpers, settings
src/taskpane/      task pane UI (vanilla TS, no framework)
tests/             vitest unit tests
scripts/           icon + zip packaging (no extra dependencies)
```

## Supported clients

New Outlook for Windows, classic Outlook for Windows (M365, 2307+), Outlook on the web. **Not** Outlook on Mac or mobile (no unified-manifest add-ins there).
