import { z } from "zod";

export const knowledgeSchema = z.discriminatedUnion("sourceType", [
	z.object({
		sourceType: z.literal("manual"),
		agentId: z.string().uuid(),
		title: z.string().min(1),
		bodyMd: z.string().min(1),
		sourceUrl: z.undefined().optional(),
		crawlStatus: z.undefined().optional(),
		crawlJobId: z.undefined().optional(),
	}),
	z.object({
		sourceType: z.literal("crawl"),
		agentId: z.string().uuid(),
		title: z.string().optional(),
		bodyMd: z.string().optional(),
		sourceUrl: z.string().url(),
		crawlStatus: z
			.enum(["pending", "in_progress", "completed", "failed"])
			.optional(),
		crawlJobId: z.string().optional(),
	}),
]);
