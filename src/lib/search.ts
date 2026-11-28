import { workflows } from "@/data/workflows";

/** Lightweight client-side workflow search shared by the homepage and library. */
function normalizeToken(token: string) {
  return token.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function tokenMatches(haystack: string, token: string) {
  if (!token) return false;
  if (haystack.includes(token)) return true;
  if (token.endsWith("ing") && haystack.includes(token.slice(0, -3))) return true;
  if (token.endsWith("s") && haystack.includes(token.slice(0, -1))) return true;
  if (haystack.includes(`${token}s`)) return true;
  return false;
}

export function matchesQuery(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const tokens = normalized
    .split(/\s+/)
    .map(normalizeToken)
    .filter((token) => token.length >= 3);

  return workflows.filter((workflow) => {
    const haystack = [
      workflow.title,
      workflow.description,
      workflow.category,
      ...workflow.tools,
    ]
      .join(" ")
      .toLowerCase();

    if (haystack.includes(normalized)) return true;
    if (tokens.length === 0) return false;

    // Prefer full-token matches; require most words so short queries stay useful
    const hitCount = tokens.filter((token) =>
      tokenMatches(haystack, token)
    ).length;

    if (tokens.length <= 2) return hitCount === tokens.length;
    return hitCount >= Math.ceil(tokens.length * 0.6);
  });
}
