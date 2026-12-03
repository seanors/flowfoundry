// Builds appPackage/build/inbox-flow.zip for upload (Teams admin / M365 admin center / sideload).
// Usage: ADDIN_HOST=https://inboxflow.example.com node scripts/package-app.mjs
// ADDIN_ONLY=1 leaves out the Copilot agent (use when the agent already exists in Agent Builder).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { zip } from "./png.mjs";

const host = (process.env.ADDIN_HOST ?? "https://localhost:3000").replace(/\/$/, "");
const manifest = readFileSync("appPackage/manifest.json", "utf8").replaceAll("https://localhost:3000", host);
const hostName = new URL(host).host;
const m = JSON.parse(manifest);
m.validDomains = [hostName];
const addinOnly = process.env.ADDIN_ONLY === "1";
if (addinOnly) delete m.copilotAgents;
const files = [
  { name: "manifest.json", data: Buffer.from(JSON.stringify(m, null, 2)) },
  ...(addinOnly ? [] : [{ name: "declarativeAgent.json", data: readFileSync("appPackage/declarativeAgent.json") }]),
  { name: "color.png", data: readFileSync("appPackage/color.png") },
  { name: "outline.png", data: readFileSync("appPackage/outline.png") },
];
mkdirSync("appPackage/build", { recursive: true });
writeFileSync("appPackage/build/inbox-flow.zip", zip(files));
console.log(`appPackage/build/inbox-flow.zip written for host ${host}`);
