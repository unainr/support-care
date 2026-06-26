"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	Bot,
	Add01Icon,
	Settings01Icon,
	BookOpen01Icon,
	Inbox,
	Circle,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { useOrgSwitch } from "@/modules/agents/hooks/use-org-switch";

// ── types ──────────────────────────────────────────────
type Agent = {
	id: string;
	name: string;
	slug: string;
	themeColor: string;
	logoUrl: string | null;
	introMessage: string;
	isPublished: boolean;
	createdAt: string;
};

// ── single agent card ───────────────────────────────────
function AgentCard({ agent }: { agent: Agent }) {
	return (
		<div className="group relative flex flex-col gap-4 rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md">
			{/* top row: avatar + name + status */}
			<div className="flex items-start justify-between gap-3">
				<div className="flex items-center gap-3">
					{/* color dot / logo */}
					<div
						className="flex size-10 shrink-0 items-center justify-center rounded-lg text-white"
						style={{ backgroundColor: agent.themeColor }}>
						{agent.logoUrl ? (
							<img
								src={agent.logoUrl}
								alt={agent.name}
								className="size-full rounded-lg object-cover"
							/>
						) : (
							<HugeiconsIcon
								icon={Bot}
								size={18}
								color="white"
								strokeWidth={1.5}
							/>
						)}
					</div>

					<div className="min-w-0">
						<p className="truncate font-medium text-foreground">{agent.name}</p>
						<p className="truncate text-xs text-muted-foreground">
							widget/{agent.slug}
						</p>
					</div>
				</div>

				{/* published badge */}
				<span
					className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
						agent.isPublished
							? "bg-green-500/10 text-green-600"
							: "bg-muted text-muted-foreground"
					}`}>
					<HugeiconsIcon
						icon={Circle}
						size={7}
						color="currentColor"
						strokeWidth={3}
					/>
					{agent.isPublished ? "Live" : "Draft"}
				</span>
			</div>

			{/* intro message preview */}
			<p className="line-clamp-2 text-sm text-muted-foreground">
				{agent.introMessage}
			</p>

			{/* quick action links */}
			<div className="flex items-center gap-2 border-t border-border pt-3">
				<Link
					href={`/agents/${agent.id}/customize`}
					className="flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
					<HugeiconsIcon
						icon={Settings01Icon}
						size={13}
						color="currentColor"
						strokeWidth={1.5}
					/>
					Customize
				</Link>
				<div className="h-4 w-px bg-border" />
				<Link
					href={`/agents/${agent.id}/knowledge`}
					className="flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
					<HugeiconsIcon
						icon={BookOpen01Icon}
						size={13}
						color="currentColor"
						strokeWidth={1.5}
					/>
					Knowledge
				</Link>
				<div className="h-4 w-px bg-border" />
				<Link
					href={`/knowledge?agentId=${agent.id}`}
					className="flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
					<HugeiconsIcon
						icon={Inbox}
						size={13}
						color="currentColor"
						strokeWidth={1.5}
					/>
					Inbox
				</Link>
			</div>
		</div>
	);
}

// ── empty state ─────────────────────────────────────────
function EmptyState() {
	return (
		<div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
			<div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
				<HugeiconsIcon
					icon={Bot}
					size={24}
					color="currentColor"
					strokeWidth={1.5}
				/>
			</div>
			<p className="mb-1 font-medium text-foreground">No agents yet</p>
			<p className="mb-6 text-sm text-muted-foreground">
				Create your first agent to start chatting with visitors.
			</p>
			<Button asChild size="sm">
				<Link href="/agents/new">
					<HugeiconsIcon
						icon={Add01Icon}
						size={15}
						color="currentColor"
						strokeWidth={1.5}
					/>
					Create Agent
				</Link>
			</Button>
		</div>
	);
}

// ── skeleton ────────────────────────────────────────────
function AgentCardSkeleton() {
	return (
		<div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
			<div className="flex items-center gap-3">
				<div className="size-10 shrink-0 animate-pulse rounded-lg bg-muted" />
				<div className="flex flex-col gap-1.5">
					<div className="h-4 w-28 animate-pulse rounded bg-muted" />
					<div className="h-3 w-20 animate-pulse rounded bg-muted" />
				</div>
			</div>
			<div className="flex flex-col gap-1.5">
				<div className="h-3 w-full animate-pulse rounded bg-muted" />
				<div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
			</div>
			<div className="h-px w-full bg-border" />
			<div className="flex gap-2">
				<div className="h-7 flex-1 animate-pulse rounded-md bg-muted" />
				<div className="h-7 flex-1 animate-pulse rounded-md bg-muted" />
				<div className="h-7 flex-1 animate-pulse rounded-md bg-muted" />
			</div>
		</div>
	);
}

// ── main list ───────────────────────────────────────────
export function AgentList() {
	const { data, isLoading, isError } = useOrgSwitch();

	if (isLoading) {
		return (
			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{Array.from({ length: 3 }).map((_, i) => (
					<AgentCardSkeleton key={i} />
				))}
			</div>
		);
	}

	if (isError) {
		return (
			<div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-destructive">
				Failed to load agents. Please refresh the page.
			</div>
		);
	}

	if (!data?.data.length) {
		return <EmptyState />;
	}

	return (
		<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{data.data.map((agent) => (
				<AgentCard key={agent.id} agent={agent} />
			))}
		</div>
	);
}
