export type Bucket = "important" | "other" | "newsletters" | "notifications" | "calendar";

export const BUCKETS: { id: Bucket; label: string; key: string }[] = [
  { id: "important", label: "Important", key: "1" },
  { id: "other", label: "Other", key: "2" },
  { id: "newsletters", label: "Newsletters", key: "3" },
  { id: "notifications", label: "Notifications", key: "4" },
  { id: "calendar", label: "Calendar", key: "5" },
];

export interface Address {
  name: string;
  address: string;
}

export interface MailSummary {
  id: string;
  conversationId: string;
  subject: string;
  from: Address;
  toRecipients: Address[];
  ccRecipients: Address[];
  receivedDateTime: string; // ISO
  bodyPreview: string;
  isRead: boolean;
  importance: "low" | "normal" | "high";
  hasAttachments: boolean;
  flagged: boolean;
  categories: string[];
  internetMessageHeaders?: { name: string; value: string }[];
  meetingMessageType?: string;
}

export interface SentMail {
  id: string;
  conversationId: string;
  subject: string;
  toRecipients: Address[];
  sentDateTime: string; // ISO
}

export interface InboundRef {
  conversationId: string;
  from: Address;
  receivedDateTime: string; // ISO
}

export interface TriageConfig {
  me: string; // user's SMTP address
  vipSenders: string[]; // addresses or @domain entries
  internalDomains: string[]; // e.g. ["bdo.com"]
}

export interface TriageResult {
  bucket: Bucket;
  score: number;
  reasons: string[];
}

export interface ActionItem {
  text: string;
  due?: string;
}

export interface FollowUp {
  sent: SentMail;
  daysWaiting: number;
}
