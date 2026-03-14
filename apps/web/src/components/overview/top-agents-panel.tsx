interface TopAgent {
  id: string;
  name: string;
  transactionCount: number;
  status: string;
}

export interface TopAgentsPanelProps {
  agents: TopAgent[];
}

export function TopAgentsPanel({ agents }: TopAgentsPanelProps) {
  if (agents.length === 0) return null;
  return (
    <ul className="space-y-2">
      {agents.map((agent, i) => (
        <li
          key={agent.id}
          className="flex items-center justify-between rounded-lg border border-border bg-surface-2/30 px-3 py-2 transition-colors hover:border-border-subtle"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-mono text-text-muted w-5 shrink-0">
              #{i + 1}
            </span>
            <span className="truncate text-sm text-text-primary">{agent.name}</span>
          </div>
          <span className="shrink-0 text-xs font-mono text-text-muted tabular-nums">
            {agent.transactionCount} txns
          </span>
        </li>
      ))}
    </ul>
  );
}
