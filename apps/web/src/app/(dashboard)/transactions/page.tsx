import { Suspense } from "react";
import { TransactionsContent } from "./transactions-content";
import { StatCardsSkeleton, TableSkeleton } from "@/components/ui";

export default function TransactionsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 p-6">
          <StatCardsSkeleton count={5} />
          <TableSkeleton rows={5} cols={9} />
        </div>
      }
    >
      <TransactionsContent />
    </Suspense>
  );
}
