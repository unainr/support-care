import {
  pgTable,
  text,
  timestamp,
  pgEnum,
  uniqueIndex,
  index,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────
// Clerk owns: auth, orgs, members, roles, invites, billing
// ─────────────────────────────────────────────

export const senderTypeEnum = pgEnum("sender_type", [
  "visitor",
  "ai",
  "human",
]);

export const knowledgeSourceTypeEnum = pgEnum("knowledge_source_type", [
  "manual",
  "crawl",
]);

export const crawlStatusEnum = pgEnum("crawl_status", [
  "pending",
  "in_progress",
  "completed",
  "failed",
]);

// ─────────────────────────────────────────────
// AGENTS
// ─────────────────────────────────────────────
export const agents = pgTable(
  "agents",
  {
    id:              uuid("id").defaultRandom().primaryKey(),
    orgId:           text("org_id").notNull(),
    createdByUserId: text("created_by_user_id").notNull(),

    name:            text("name").notNull(),
    slug:            text("slug").notNull(),

    // customize
    themeColor:      text("theme_color").notNull().default("#000000"),
    logoUrl:         text("logo_url"),
    introMessage:    text("intro_message").notNull().default("Hi! How can I help you today?"),

    isPublished:     boolean("is_published").notNull().default(false),

    createdAt:       timestamp("created_at").notNull().defaultNow(),
    updatedAt:       timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("agents_org_idx").on(table.orgId),
    uniqueIndex("agents_org_slug_idx").on(table.orgId, table.slug),
  ]
);

// ─────────────────────────────────────────────
// KNOWLEDGE ENTRIES
// ─────────────────────────────────────────────
export const knowledgeEntries = pgTable(
  "knowledge_entries",
  {
    id:          uuid("id").defaultRandom().primaryKey(),
    orgId:       text("org_id").notNull(),
    agentId:     uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),

    sourceType:  knowledgeSourceTypeEnum("source_type").notNull(),

    // manual
    title:       text("title"),
    bodyMd:      text("body_md"),

    // crawl — add Firecrawl integration later
    sourceUrl:   text("source_url"),
    crawlStatus: crawlStatusEnum("crawl_status"),
    crawlJobId:  text("crawl_job_id"),

    createdAt:   timestamp("created_at").notNull().defaultNow(),
    updatedAt:   timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("knowledge_agent_idx").on(table.agentId),
  ]
);

// ─────────────────────────────────────────────
// TICKETS
// ─────────────────────────────────────────────
export const tickets = pgTable(
  "tickets",
  {
    id:           uuid("id").defaultRandom().primaryKey(),
    orgId:        text("org_id").notNull(),
    agentId:      uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),

    // visitor has no account — auto-generate a name to identify them in inbox
    // e.g. "Visitor #4821" — just a random number suffix stored here
    visitorId:    uuid("visitor_id").notNull().defaultRandom(), // stable id for the session
    visitorName:  text("visitor_name").notNull(),               // "Visitor #4821"

    createdAt:    timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("tickets_agent_idx").on(table.agentId),
    index("tickets_org_idx").on(table.orgId),
  ]
);

// ─────────────────────────────────────────────
// MESSAGES
// ─────────────────────────────────────────────
export const messages = pgTable(
  "messages",
  {
    id:         uuid("id").defaultRandom().primaryKey(),
    ticketId:   uuid("ticket_id").notNull().references(() => tickets.id, { onDelete: "cascade" }),

    senderType: senderTypeEnum("sender_type").notNull(),
    content:    text("content").notNull(),

    createdAt:  timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("messages_ticket_idx").on(table.ticketId),
  ]
);