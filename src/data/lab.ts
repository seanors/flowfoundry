/**
 * The Lab — real systems Sean has built with AI.
 * Keep client and employer details out of this file: describe the problem,
 * the approach and the stack, never who it was for.
 */

export type LabStatus = "Live" | "In build" | "Runs nightly" | "In daily use";

export type LabCase = {
  slug: string;
  number: string;
  kind: string;
  title: string;
  status: LabStatus;
  summary: string;
  problem: string;
  approach: string;
  stack: string[];
  howItWorks: string[];
  lessons: string[];
  /** Slug of a library workflow that teaches the same idea, if any. */
  relatedWorkflow?: string;
};

export const labCases: LabCase[] = [
  {
    slug: "escalation-engine",
    number: "01",
    kind: "Automation",
    title: "Escalation engine for overdue deliverables",
    status: "Live",
    summary:
      "A flow that turns a tracker of late items into tiered, per-recipient follow-up drafts.",
    problem:
      "Chasing late filings across 20+ jurisdictions meant writing dozens of follow-ups by hand, with inconsistent tone and several emails to the same person.",
    approach:
      "A flow reads the tracker, picks a tone tier by days overdue and builds one consolidated draft per recipient, ready for a human to review and send.",
    stack: ["Power Automate", "Excel", "Dataverse", "Outlook"],
    howItWorks: [
      "Reads open items from an Excel tracker on a schedule.",
      "Normalises every due date, then works out how many days each item is overdue.",
      "Assigns a tier: friendly nudge, firm reminder or escalation.",
      "Groups items by recipient so each person gets one email with a table of everything they owe.",
      "Creates drafts only. Sending stays a human decision.",
    ],
    lessons: [
      "Dates are the hard part. Excel stores some as serial numbers and some as text like 12-Mar-2026, so everything is converted to one ISO format before any comparison.",
      "Comparing dates as plain text gives wrong answers. Compare normalised dates, never the raw strings.",
      "Drafts, not sends, is what makes people trust an automation like this.",
    ],
    relatedWorkflow: "chase-overdue-deliverables-with-tiered-follow-up-drafts",
  },
  {
    slug: "indirect-tax-insights",
    number: "02",
    kind: "Analytics",
    title: "Global indirect tax insights report",
    status: "In build",
    summary:
      "One Power BI view of VAT and GST amounts across countries, fed by a shared template.",
    problem:
      "VAT and GST figures sat in separate local files, with no single view of tax amounts and trends across countries.",
    approach:
      "A shared Excel template that each local team fills in, feeding one Power BI report focused on tax amounts and insights rather than filing status.",
    stack: ["Power BI", "Excel", "Claude"],
    howItWorks: [
      "A central team fills a setup tab once: client, jurisdictions and entities.",
      "Each local team adds only the filed-return figures the report needs.",
      "Power BI combines every template into one model of amounts by country and period.",
      "A dummy version goes to the team first to collect feedback before real data is loaded.",
    ],
    lessons: [
      "Ask local teams for as little as possible. Every extra column is a reason for a template to come back late.",
      "Decide early what the report is for. Insights on amounts and compliance status are two different reports.",
    ],
  },
  {
    slug: "meeting-to-knowledge",
    number: "03",
    kind: "Knowledge",
    title: "Meeting-to-knowledge pipeline",
    status: "Runs nightly",
    summary:
      "Every recorded meeting lands in one Notion knowledge base, titled, tagged and filed.",
    problem:
      "Meeting notes lived in three apps, and copying transcripts between them was a daily chore.",
    approach:
      "Recordings land in one Notion knowledge base each night, titled and tagged, then the work ones are routed to the right folder automatically.",
    stack: ["Notion AI", "Pocket", "Power Automate", "Claude"],
    howItWorks: [
      "Meetings are recorded with Notion AI notes or a Pocket device.",
      "At midnight a scheduled task brings new Pocket transcripts into the Notion knowledge base.",
      "Each note gets a descriptive title from its content, plus type, tags and source.",
      "At the end of the day, work transcripts are sent as text files to a work inbox, where a flow files them by subject line.",
    ],
    lessons: [
      "When the AI can't tell which client a meeting was about, leaving the field blank for review beats a confident wrong guess.",
      "Give empty recordings an obvious title so they can be deleted in bulk.",
    ],
    relatedWorkflow: "file-every-meeting-transcript-as-a-searchable-note",
  },
  {
    slug: "wardrobe-studio",
    number: "04",
    kind: "Personal app",
    title: "Wardrobe Studio",
    status: "In daily use",
    summary:
      "A private styling app built from a photo album, suggesting outfits and wardrobe gaps.",
    problem:
      "Getting dressed and deciding what to keep, repair or buy took more thought than it should.",
    approach:
      "A private styling app built from a photo album, suggesting outfits and what to keep, repair or buy.",
    stack: ["Claude artifacts", "Google Photos"],
    howItWorks: [
      "Clothes are photographed into one Google Photos album.",
      "Claude builds the catalogue from the album inside a private web app.",
      "The app suggests outfits and flags pieces to keep, repair or replace.",
    ],
    lessons: [
      "The best way to learn a new AI tool is to build something small for your own life first.",
    ],
  },
  {
    slug: "meetings-wrapped",
    number: "05",
    kind: "Just for fun",
    title: "Meetings Wrapped 2026",
    status: "Live",
    summary:
      "A Spotify-style year in review of 840+ meetings, built from my own notes and calendar.",
    problem:
      "A year of back-to-back meetings is full of good stories, but nobody counts them, and anything you share has to stay clear of client names.",
    approach:
      "Claude read a year of meeting titles and times, found the patterns, and designed ten Wrapped-style cards I could review, trim and post.",
    stack: ["Claude", "Calendar", "Meeting notes"],
    howItWorks: [
      "Pulled every meeting from my notes and calendar for the year: titles, dates and times only.",
      "Claude counted the totals, the busiest day, the top words in titles, languages and countries mentioned.",
      "I reviewed the stats and cut anything that pointed to a client, a colleague or a confidential project.",
      "Claude designed ten 1080×1350 cards, one big number and one joke each, exported as a carousel.",
    ],
    lessons: [
      "Stats first, design second. Reviewing the numbers before any card exists is what keeps it safe to post.",
      "Approximate is fine, invented isn't. A \"~300 hours\" is honest. A made-up record isn't.",
      "The funniest stats are rarely the biggest ones. Five meetings about scheduling meetings beat 840 meetings.",
    ],
    relatedWorkflow: "make-your-own-meetings-wrapped",
  },
];

export function getLabCase(slug: string): LabCase | undefined {
  return labCases.find((c) => c.slug === slug);
}

export const labStatusColor: Record<LabStatus, string> = {
  Live: "text-signal",
  "Runs nightly": "text-signal",
  "In daily use": "text-signal",
  "In build": "text-operations-text",
};
