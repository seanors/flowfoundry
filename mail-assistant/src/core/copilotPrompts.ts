/**
 * Prompts handed to Microsoft 365 Copilot. The add-in never sends mail content to an
 * LLM itself: it builds a prompt (no message body included) and the user runs it in
 * Copilot, which already has tenant-governed access to the open email.
 */

export type Tone = "concise" | "friendly" | "formal" | "decline" | "accept";

export const TONES: { id: Tone; label: string }[] = [
  { id: "concise", label: "Concise" },
  { id: "friendly", label: "Friendly" },
  { id: "formal", label: "Formal" },
  { id: "accept", label: "Say yes" },
  { id: "decline", label: "Politely decline" },
];

const TONE_GUIDE: Record<Tone, string> = {
  concise: "Keep it under 80 words, direct, no filler.",
  friendly: "Warm and collegial, but still brief.",
  formal: "Formal client-appropriate tone suitable for a professional services firm.",
  accept: "Agree to the request and confirm any next step or date mentioned.",
  decline: "Decline politely, give a brief reason placeholder [reason], and suggest an alternative if sensible.",
};

export function summarizePrompt(subject: string): string {
  return [
    `Summarize the email thread "${subject}" for me.`,
    "Format:",
    "- TL;DR (1 sentence)",
    "- Key points (max 4 bullets)",
    "- What is being asked of me, by whom, and by when",
    "- Open questions / risks",
  ].join("\n");
}

export function draftReplyPrompt(subject: string, tone: Tone, intent = ""): string {
  return [
    `Draft a reply to the email "${subject}" in my writing style (match how I usually write in my Sent Items).`,
    TONE_GUIDE[tone],
    intent ? `What I want to say: ${intent}` : "Answer every direct question in the email.",
    "Do not invent facts, figures or commitments; use [placeholders] where information is missing.",
    "Do not include a subject line.",
  ].join("\n");
}

export function actionItemsPrompt(subject: string): string {
  return [
    `From the email thread "${subject}", list every action item.`,
    "For each: the task, the owner (me or someone else), and the due date if stated.",
    "Put items I own first. Output as a checklist.",
  ].join("\n");
}

export function followUpPrompt(subject: string, recipients: string, daysWaiting: number): string {
  return [
    `I sent "${subject}" to ${recipients} ${daysWaiting} days ago and haven't had a reply.`,
    "Draft a short, polite follow-up in my style that restates the one thing I need from them.",
  ].join("\n");
}

/**
 * Hands the open email to Copilot as a proposed My Work Dashboard row. Copilot only
 * writes to the list after the user replies "sync" (same rules as the scheduled prompt).
 */
export function dashboardRowPrompt(subject: string): string {
  return [
    `From the email thread "${subject}", propose rows for my Microsoft List "My Work Dashboard".`,
    "One numbered row per open item: my actions, commitments I made, things I'm waiting on, and risks.",
    "Columns: Title | Client | Type (Action, Commitment, Chase or Risk) | Priority (High, Medium or Low) | Next move | Who / waiting on | Source (link to this email) | Due date (only if stated).",
    "If an item on the list already covers this workstream, propose updating its Next move instead of adding a row.",
    "Do not edit the list until I reply \"sync\". When I do: Status = Open, Last activity = today; never change Reply Status, EmailID, Conversation ID, follow-up fields or Do today; never delete.",
  ].join("\n");
}
