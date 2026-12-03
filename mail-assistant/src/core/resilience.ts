/** Pure helpers for talking to Microsoft Graph reliably (paging, throttling, error text). */

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly body: string,
  ) {
    super(`HTTP ${status}`);
  }
}

const RETRYABLE = new Set([429, 502, 503, 504]);
export const MAX_RETRIES = 3;

export function isRetryable(status: number): boolean {
  return RETRYABLE.has(status);
}

/** Honour Graph's Retry-After (seconds); otherwise exponential backoff 1s, 2s, 4s… capped at 30s. */
export function retryDelayMs(retryAfter: string | null, attempt: number): number {
  const secs = retryAfter ? Number(retryAfter) : NaN;
  if (Number.isFinite(secs) && secs >= 0) return Math.min(secs, 30) * 1000;
  return Math.min(1000 * 2 ** attempt, 30_000);
}

export interface Page<T> {
  value: T[];
  "@odata.nextLink"?: string;
}

/** Follows @odata.nextLink until `max` items are collected or there are no more pages. */
export async function collectPages<T>(first: string, max: number, fetchPage: (url: string) => Promise<Page<T>>): Promise<T[]> {
  const out: T[] = [];
  let url: string | undefined = first;
  while (url && out.length < max) {
    const page = await fetchPage(url);
    out.push(...page.value);
    url = page["@odata.nextLink"];
  }
  return out.slice(0, max);
}

/** Turns technical failures into a sentence the user can act on. */
export function friendlyError(err: unknown): string {
  if (err instanceof HttpError) {
    if (err.status === 401) return "Your sign-in expired. Close and reopen the pane to sign in again.";
    if (err.status === 403) return "Access was denied. The app's mailbox permission may not be approved yet. Contact IT.";
    if (err.status === 404) return "That email no longer exists. It may have been moved or deleted.";
    if (err.status === 429 || err.status === 503) return "Microsoft 365 is busy right now. Try again in a minute.";
    if (err.status >= 500) return "Microsoft 365 had a temporary problem. Try again shortly.";
    return `Request failed (HTTP ${err.status}).`;
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (/failed to fetch|network/i.test(msg)) return "Can't reach Microsoft 365. Check your network or VPN connection.";
  if (/user_cancelled|popup_window_error|interaction_required/i.test(msg)) return "Sign-in was cancelled or blocked. Try again.";
  return msg || "Something went wrong.";
}
