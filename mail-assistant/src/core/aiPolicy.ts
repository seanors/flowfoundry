import { isVip as matchesEntry } from "./triage";

/**
 * Engagement-level AI restrictions. Some client contracts (MSA/SOW) prohibit or limit
 * AI processing of their data. Any email involving a listed address or @domain gets
 * no Copilot handoff from this add-in.
 */
export function aiRestrictionFor(participants: string[], restricted: string[]): string | null {
  for (const p of participants) {
    if (!p) continue;
    const hit = restricted.find((r) => matchesEntry(p, [r]));
    if (hit) return hit;
  }
  return null;
}

export function exclusionClause(restricted: string[]): string {
  return restricted.length
    ? `\nExclude any email to or from these addresses/domains (client AI restrictions): ${restricted.join(", ")}.`
    : "";
}
