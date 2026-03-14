import { Suspense } from "react";
import { AgentsContent } from "./agents-content";
import { StatCardsSkeleton, TableSkeleton } from "@/components/ui";

export default function AgentsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 p-6">
          <StatCardsSkeleton count={4} />
          <TableSkeleton rows={5} cols={5} />
        </div>
      }
    >
      <AgentsContent />
    </Suspense>
  );
}
