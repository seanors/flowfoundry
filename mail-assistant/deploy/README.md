# Hosting the add-in (lite mode)

`web/` is the built task pane (static HTML/JS/CSS, no server code). Upload its
contents to the root of any HTTPS static host, for example an Azure Storage
static website (`$web` container) or an Azure Static Web App.

Then build the add-in package for that address:

```bash
npm run build && rm -rf deploy/web && mkdir -p deploy/web && cp -r dist/* deploy/web/
ADDIN_ONLY=1 ADDIN_HOST=https://<your-host> npm run package
```

`appPackage/build/inbox-flow.zip` is what Outlook installs
(My add-ins → Add a custom add-in → Add from file) or what an admin deploys
from the Microsoft 365 admin center (Integrated apps).

Without `VITE_ENTRA_CLIENT_ID` the pane runs in lite mode: current email only,
`MailboxItem.Read.User`, no Graph.
