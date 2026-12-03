import { describe, expect, it } from "vitest";
import { collectPages, friendlyError, HttpError, isRetryable, retryDelayMs, type Page } from "../src/core/resilience";
import { commandForKey } from "../src/core/shortcuts";

describe("paging", () => {
  const pages: Record<string, Page<number>> = {
    a: { value: [1, 2], "@odata.nextLink": "b" },
    b: { value: [3, 4], "@odata.nextLink": "c" },
    c: { value: [5] },
  };
  const fetchPage = async (u: string) => pages[u];

  it("follows nextLink to the end", async () => {
    expect(await collectPages("a", 100, fetchPage)).toEqual([1, 2, 3, 4, 5]);
  });

  it("stops at the cap without fetching further pages", async () => {
    const seen: string[] = [];
    const r = await collectPages("a", 3, async (u) => (seen.push(u), pages[u]));
    expect(r).toEqual([1, 2, 3]);
    expect(seen).toEqual(["a", "b"]);
  });
});

describe("throttling", () => {
  it("retries only transient statuses", () => {
    expect([429, 503, 504].every(isRetryable)).toBe(true);
    expect([400, 401, 403, 404].some(isRetryable)).toBe(false);
  });

  it("honours Retry-After, else backs off exponentially with a cap", () => {
    expect(retryDelayMs("5", 0)).toBe(5000);
    expect(retryDelayMs("120", 0)).toBe(30_000);
    expect([0, 1, 2].map((a) => retryDelayMs(null, a))).toEqual([1000, 2000, 4000]);
    expect(retryDelayMs(null, 10)).toBe(30_000);
  });
});

describe("friendly errors", () => {
  it("explains auth, permission and network failures in plain words", () => {
    expect(friendlyError(new HttpError(401, ""))).toMatch(/sign-in expired/i);
    expect(friendlyError(new HttpError(403, ""))).toMatch(/permission/i);
    expect(friendlyError(new HttpError(429, ""))).toMatch(/busy/i);
    expect(friendlyError(new TypeError("Failed to fetch"))).toMatch(/network or VPN/i);
  });
});

describe("undo shortcut", () => {
  it("maps z to undo", () => {
    expect(commandForKey({ key: "z", ctrlKey: false, metaKey: false, altKey: false })).toBe("undo");
  });
});
