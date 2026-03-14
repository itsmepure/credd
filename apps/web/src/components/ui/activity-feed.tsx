import type { ReactNode } from "react";

export interface ActivityFeedItem {
  id: string;
  message: string;
  entity?: string;
  time: string;
  icon?: ReactNode;
}

export interface ActivityFeedProps {
  items: ActivityFeedItem[];
  emptyMessage?: string;
}

export function ActivityFeed({ items, emptyMessage = "No recent activity" }: ActivityFeedProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-text-muted py-4 text-center">{emptyMessage}</p>
    );
  }
  return (
    <ul className="space-y-0">
      {items.map((item, index) => (
        <li
          key={item.id}
          className={`flex gap-3 px-1 py-2.5 transition-colors hover:bg-surface-2/50 ${
            index !== items.length - 1 ? "border-b border-border/50" : ""
          }`}
        >
          {item.icon && (
            <span className="mt-0.5 shrink-0 text-text-muted [&>svg]:h-4 [&>svg]:w-4">
              {item.icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm text-text-primary">{item.message}</p>
            {(item.entity || item.time) && (
              <p className="mt-0.5 text-xs text-text-muted font-mono">
                {[item.entity, item.time].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
