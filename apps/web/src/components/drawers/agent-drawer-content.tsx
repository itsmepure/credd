"use client";

import { DetailDrawerSection, DetailDrawerField } from "@/components/ui/detail-drawer";
import { StatusBadge, Button } from "@/components/ui";
import { formatDate } from "@/lib/formatters";
import type { Agent } from "@/lib/api/endpoints/agents";

export interface AgentDrawerContentProps {
  agent: Agent;
  onAction?: () => void;
}

function AgentStatusBadge({ status }: { status: Agent["status"] }) {
  const variant =
    status === "active" ? "success" : status === "suspended" ? "warning" : status === "pending" ? "pending" : "neutral";
  return <StatusBadge variant={variant}>{status}</StatusBadge>;
}

export function AgentDrawerContent({ agent, onAction }: AgentDrawerContentProps) {
  return (
    <>
      <DetailDrawerSection title="Identity">
        <DetailDrawerField label="Name" value={agent.name} />
        <DetailDrawerField label="Status" value={<AgentStatusBadge status={agent.status} />} />
        <DetailDrawerField label="ID" value={agent.id} mono />
      </DetailDrawerSection>
      <DetailDrawerSection title="Timeline">
        <DetailDrawerField label="Created" value={formatDate(agent.createdAt)} />
        <DetailDrawerField label="Updated" value={formatDate(agent.updatedAt)} />
      </DetailDrawerSection>
      {onAction && (
        <div className="border-t border-border px-5 py-4">
          <Button variant="primary" onClick={onAction} className="w-full">
            Create Agent
          </Button>
        </div>
      )}
    </>
  );
}
