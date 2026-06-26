"use client";
import { CreateKnowledgeForm } from "@/modules/knowledge/ui/components/create-knowledge-form";
import { KnowledgeList } from "@/modules/knowledge/ui/components/knowledge-list";
import { useSearchParams } from "next/navigation";

export default function KnowledgePage() {
  const searchParams = useSearchParams();
  const agentId = searchParams.get("agentId");

  if (!agentId) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Select an agent from the dashboard first.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <CreateKnowledgeForm agentId={agentId} />
      <KnowledgeList  />
    </div>
  );
}