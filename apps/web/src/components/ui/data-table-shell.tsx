import type { ReactNode } from "react";

export interface DataTableShellProps {
  headers: string[];
  children: ReactNode;
}

export function DataTableShell({ headers, children }: DataTableShellProps) {
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface-1">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-surface-2">
            {headers.map((h) => (
              <th
                key={h}
                className="px-5 py-3.5 font-medium text-text-muted"
                scope="col"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}
