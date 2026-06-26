import { db } from "@/drizzle/db";

import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { clerkMiddleware, getAuth } from "@clerk/hono";
import { createMiddleware } from "hono/factory";
import { eq } from "drizzle-orm";
import { knowledgeEntries } from "@/drizzle/schema";
import { knowledgeSchema } from "./schema";

// ─── auth middleware ──────────────────────────────────────────────────────────

const requireAuth = createMiddleware<{
	Variables: { userId: string; orgId: string };
}>(async (c, next) => {
	const auth = getAuth(c);
	if (!auth?.userId) return c.json({ message: "Unauthorized" }, 401);
	if (!auth.orgId) return c.json({ message: "No organization selected" }, 401);
	c.set("userId", auth.userId);
	c.set("orgId", auth.orgId);
	await next();
});

const app = new Hono()
	.use(
		"*",
		clerkMiddleware({
			publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
			secretKey: process.env.CLERK_SECRET_KEY,
		}),
	)
	// Get api
	.get("/", requireAuth, async (c) => {
		const orgId = c.get("orgId"); // always the current org

		const result = await db
			.select()
			.from(knowledgeEntries)
			.where(eq(knowledgeEntries.orgId, orgId)); // only this org's knowledge entries

		return c.json({ data: result });
	})

	// post api
	.post("/", requireAuth, zValidator("json", knowledgeSchema), async (c) => {
		const orgId = c.get("orgId");
		const {
			agentId,
			sourceType,
			title,
			bodyMd,
			sourceUrl,
			crawlStatus,
			crawlJobId,
		} = await c.req.valid("json");

		const [data] = await db
			.insert(knowledgeEntries)
			.values({
				orgId,
				agentId,
				sourceType,
				title,
				bodyMd,
				sourceUrl,
				crawlStatus,
				crawlJobId,
			})
			.returning();

		return c.json(data, 201);
	});

export default app;
