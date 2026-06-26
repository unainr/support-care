import { db } from "@/drizzle/db";

import { generateSlug } from "@/lib/utils";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { clerkMiddleware, getAuth } from "@clerk/hono";
import { createMiddleware } from "hono/factory";
import { eq, and } from "drizzle-orm";
import { agents } from "@/drizzle/schema";
import { agentSchema } from "./schema";

// schame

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
			.from(agents)
			.where(eq(agents.orgId, orgId)); // only this org's agents

		return c.json({ data: result });
	})
	
    // post api
    .post("/",requireAuth, zValidator("json",agentSchema),async (c)=>{
        const userId = c.get("userId")
        const orgId = c.get("orgId")
        const { name } = await c.req.valid("json")

        const slug = generateSlug(name)
        const [data] = await db.insert(agents).values({
            name,
            slug,
            orgId,
            createdByUserId: userId,
        }).returning()
        return c.json(data,201)
    })

export default app;
