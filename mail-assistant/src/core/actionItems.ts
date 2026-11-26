import type { ActionItem } from "./types";

/**
 * Lightweight, offline action-item extraction. This is the instant preview shown in
 * the task pane; "Extract with Copilot" gives the richer AI version.
 */

const REQUEST =
  /\b(can you|could you|would you|please|pls|need you to|i need|we need|action required|make sure|remember to|don't forget to|let me know|send (me|over)|review|approve|confirm|sign)\b/i;
const DUE =
  /\b(?:by|before|due|no later than|until)\s+((?:end of (?:day|week|month)|eod|eow|cob|today|tonight|tomorrow|(?:next\s+)?(?:mon|tues|wednes|thurs|fri|satur|sun)day|\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?|\d{1,2}(?::\d{2})?\s*(?:am|pm))(?:\s+at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm))?)/i;
const QUOTED_REPLY = /^(>|on .+ wrote:|from:\s|sent:\s|-----original message-----)/i;

export function splitSentences(text: string): string[] {
  const lines: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (QUOTED_REPLY.test(line.trim())) break; // stop at quoted history
    lines.push(line);
  }
  return lines
    .join(" ")
    .split(/(?<=[.!?])\s+|\s+[•\-*]\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length > 3);
}

export function extractActionItems(text: string, max = 8): ActionItem[] {
  const items: ActionItem[] = [];
  const seen = new Set<string>();
  for (const s of splitSentences(text)) {
    if (!REQUEST.test(s) && !DUE.test(s)) continue;
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const due = s.match(DUE)?.[1];
    items.push(due ? { text: s, due } : { text: s });
    if (items.length >= max) break;
  }
  return items;
}
