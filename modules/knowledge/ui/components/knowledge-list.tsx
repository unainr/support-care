"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { BookOpen01Icon, ArrowUpRightIcon, Circle, Document } from "@hugeicons/core-free-icons";
import { useKnowledge } from "@/modules/knowledge/hooks/use-knowledge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

type KnowledgeEntry = {
  id: string;
  agentId: string;
  sourceType: "manual" | "crawl";
  title: string | null;
  bodyMd: string | null;
  sourceUrl: string | null;
  crawlStatus: string | null;
  crawlJobId: string | null;
  createdAt: string;
};

function KnowledgeCard({ entry }: { entry: KnowledgeEntry }) {
  return (
    <Card className="border border-border bg-card transition-shadow hover:shadow-md">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">{entry.title || "Untitled knowledge"}</CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {entry.sourceType === "manual" ? "Manual entry" : "Crawled source"}
            </CardDescription>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ${
              entry.sourceType === "manual"
                ? "bg-slate-100 text-slate-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            <HugeiconsIcon icon={Circle} size={8} color="currentColor" strokeWidth={3} />
            {entry.sourceType}
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {entry.bodyMd ? entry.bodyMd.slice(0, 140) : "No content available."}
        </p>

        {entry.sourceUrl ? (
          <div className="flex flex-wrap items-center gap-2 text-sm text-primary">
            <HugeiconsIcon icon={ArrowUpRightIcon} size={14} />
            <Link href={entry.sourceUrl} className="underline" target="_blank" rel="noreferrer">
              View source
            </Link>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{entry.crawlStatus ? `Status: ${entry.crawlStatus}` : "No crawl status"}</span>
          <span>{new Date(entry.createdAt).toLocaleDateString()}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function KnowledgeEmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
        <HugeiconsIcon icon={Document} size={24} />
      </div>
      <p className="mb-2 text-lg font-medium">No knowledge entries yet</p>
      <p className="mb-6 text-sm text-muted-foreground">
        Add manual documents or crawl sources to populate knowledge for your agent.
      </p>
      <Button asChild variant="outline" size="sm">
        <Link href="/agents">Browse agents</Link>
      </Button>
    </div>
  );
}

export function KnowledgeList() {
  const { data, isLoading, isError } = useKnowledge();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="animate-pulse border border-border bg-muted p-6" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-destructive">
        Failed to load knowledge entries. Please refresh the page.
      </div>
    );
  }

  if (!data?.data.length) {
    return <KnowledgeEmptyState />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Knowledge entries</h2>
          <p className="text-sm text-muted-foreground">
            Manage the documents and sources your agent uses to answer questions.
          </p>
        </div>
        <Button asChild>
          <Link href="/agents">View agents</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.data.map((entry: KnowledgeEntry) => (
          <KnowledgeCard key={entry.id} entry={entry} />
        ))}
      </div>
    </div>
  );
}
