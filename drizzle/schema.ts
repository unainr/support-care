import {
pgTable,
text,
timestamp,
jsonb,
pgEnum,
uniqueIndex,
index,
boolean,
uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─────────────────────────────────────────────
// NOTE ON CLERK
// ─────────────────────────────────────────────
// Clerk fully owns: auth, organizations, members, roles, invites, billing.
// Nothing here duplicates that. orgId / userId are just plain text columns
// pulled from Clerk's auth() in your Hono middleware — no local FK tables.

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────

export const ticketStatusEnum = pgEnum("ticket_status", [
"open",
"pending", // waiting on visitor reply
"ai_handling", // AI is actively working it
"needs_human", // AI escalated, waiting for org member
"resolved",
"closed",
]);

export const senderTypeEnum = pgEnum("sender_type", [
"visitor", // end-user chatting via the widget
"ai",
"human", // org member who jumped in
]);

export const knowledgeSourceTypeEnum = pgEnum("knowledge_source_type", [
"manual", // written directly in the UI
"crawl", // pulled in via Firecrawl
]);

export const crawlStatusEnum = pgEnum("crawl_status", [
"pending",
"in_progress",
"completed",
"failed",
]);

// ─────────────────────────────────────────────
// AGENTS
// The core entity — a customizable AI chat widget owned by a Clerk org.
// An org can have multiple agents (e.g. one per product or site).
// ─────────────────────────────────────────────
export const agents = pgTable(
"agents",
{
 id: uuid("id").defaultRandom().primaryKey(),
orgId: text("org_id").notNull(), // Clerk orgId
createdByUserId: text("created_by_user_id").notNull(), // Clerk userId

name: text("name").notNull(),
slug: text("slug").notNull(), // public embed URL segment

// ── Customize tab ──
themeColor: text("theme_color").notNull().default("#000000"),
logoUrl: text("logo_url"),
introMessage: text("intro_message").notNull().default("Hi! How can I help you today?"),

// catch-all for future customize options (font, position, avatar style…)
// without needing a migration every time
widgetConfig: jsonb("widget_config").$type<Record<string, unknown>>(),

isPublished: boolean("is_published").notNull().default(false),

createdAt: timestamp("created_at").notNull().defaultNow(),
updatedAt: timestamp("updated_at").notNull().defaultNow(),
},
(table) => [
index("agents_org_idx").on(table.orgId),
uniqueIndex("agents_org_slug_idx").on(table.orgId, table.slug),
]
);

// ─────────────────────────────────────────────
// KNOWLEDGE ENTRIES
// Supports two flows: manually written, or crawled via Firecrawl.
// Both live in the same table — sourceType tells you which fields are populated.
// ─────────────────────────────────────────────
export const knowledgeEntries = pgTable(
"knowledge_entries",
{
 id: uuid("id").defaultRandom().primaryKey(),
orgId: text("org_id").notNull(), // Clerk orgId
agentId: text("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),

sourceType: knowledgeSourceTypeEnum("source_type").notNull(),

// ── manual fields ──
title: text("title"),
company: text("company"),
expert: text("expert"), // who owns / wrote this
bodyMd: text("body_md"), // full markdown body
coverImageUrl: text("cover_image_url"),

// ── crawl fields ──
sourceUrl: text("source_url"), // the URL Firecrawl pulled from
crawlStatus: crawlStatusEnum("crawl_status"),
crawlJobId: text("crawl_job_id"), // Firecrawl job id for polling

// nullable for now — add pgvector later when you want semantic search
embedding: jsonb("embedding").$type<number[]>(),

createdAt: timestamp("created_at").notNull().defaultNow(),
updatedAt: timestamp("updated_at").notNull().defaultNow(),
},
(table) => [
index("knowledge_agent_idx").on(table.agentId),
index("knowledge_org_idx").on(table.orgId),
]
);

// ─────────────────────────────────────────────
// TICKETS
// One ticket = one conversation thread between a visitor and an agent widget.
// ─────────────────────────────────────────────
export const tickets = pgTable(
"tickets",
{
 id: uuid("id").defaultRandom().primaryKey(),
orgId: text("org_id").notNull(), // Clerk orgId
agentId: text("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),

// visitor doesn't have a Clerk account — just capture what they give us
visitorEmail: text("visitor_email"),
visitorName: text("visitor_name"),

// set when a human org member takes over from the AI
claimedByUserId: text("claimed_by_user_id"), // Clerk userId, nullable

subject: text("subject"),
status: ticketStatusEnum("status").notNull().default("open"),

// AI writes this when escalating so the human has instant context
aiSummary: text("ai_summary"),

createdAt: timestamp("created_at").notNull().defaultNow(),
updatedAt: timestamp("updated_at").notNull().defaultNow(),
resolvedAt: timestamp("resolved_at"),
},
(table) => [
index("tickets_org_idx").on(table.orgId),
index("tickets_agent_idx").on(table.agentId),
index("tickets_org_status_idx").on(table.orgId, table.status),
]
);

// ─────────────────────────────────────────────
// MESSAGES
// The actual chat thread — visitor, AI, and human replies all in one place.
// ─────────────────────────────────────────────
export const messages = pgTable(
"messages",
{
 id: uuid("id").defaultRandom().primaryKey(),
ticketId: text("ticket_id").notNull().references(() => tickets.id, { onDelete: "cascade" }),

senderType: senderTypeEnum("sender_type").notNull(),
senderUserId: text("sender_user_id"), // Clerk userId — only set when senderType = "human"

content: text("content").notNull(),

// tools the AI called while producing this message
// ("searched knowledge base", "escalated ticket", etc.)
// lets you show a "Sources" or "Actions taken" UI under AI messages
aiToolCalls: jsonb("ai_tool_calls").$type<
{ tool: string; input: unknown; output: unknown }[]
>(),

createdAt: timestamp("created_at").notNull().defaultNow(),
},
(table) => [
index("messages_ticket_idx").on(table.ticketId),
]
);

